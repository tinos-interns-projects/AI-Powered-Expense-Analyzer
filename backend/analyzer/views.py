from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status

from django.contrib.auth.models import User
from django.contrib.auth import authenticate

from django.shortcuts import render
from django.http import HttpResponse

from django.db.models import Sum
from django.db.models.functions import TruncMonth

from .models import Expense, UserProfile
from .serializers import ExpenseSerializer, UserProfileSerializer

import pandas as pd
import joblib
import os
import csv

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated

from django.db.models import Sum
from django.db.models.functions import TruncMonth


# =========================
# TEMPLATE PAGES
# =========================
def test_page(request):
    return render(request, 'test.html')

def login_page(request):
    return render(request, 'login.html')

def signup_page(request):
    return render(request, 'signup.html')

def dashboard_page(request):
    return render(request, 'dashboard.html')

def upload_page(request):
    return render(request, 'upload.html')


# =========================
# REGISTER API
# =========================
@api_view(['POST'])
def register_view(request):
    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response({"error": "Email and password required"}, status=400)

    if User.objects.filter(email=email).exists():
        return Response({"error": "User already exists"}, status=400)

    user = User.objects.create_user(
        username=email,
        email=email,
        password=password
    )

    return Response({"message": "User created successfully"}, status=201)


# =========================
# LOGIN API
# =========================
@api_view(['POST'])
def login(request):
    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response({"error": "Email and password required"}, status=400)

    user = authenticate(username=email, password=password)

    if user is None:
        return Response({"error": "Invalid credentials"}, status=401)

    refresh = RefreshToken.for_user(user)

    return Response({
        "message": "Login successful",
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "username": user.username,
        "email": user.email,
        "id": user.id
    })


# =========================
# LOAD MODEL
# =========================
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model.pkl')

try:
    model = joblib.load(MODEL_PATH)
except:
    model = None


# =========================
# EXPENSES API
# =========================
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def expenses(request):

    if request.method == 'GET':
        data = Expense.objects.filter(user=request.user).order_by('-date')
        serializer = ExpenseSerializer(data, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = ExpenseSerializer(data=request.data)

        if serializer.is_valid():
            expense = serializer.save(user=request.user)

            # ✅ FIX: DO NOT OVERRIDE CATEGORY
            expense.type = "Expense"
            expense.save()

            if model:
                try:
                    pred = model.predict([[expense.amount]])
                    anomaly = "Yes" if pred[0] == -1 else "No"
                except:
                    anomaly = "Unknown"
            else:
                anomaly = "Model not loaded"

            return Response({
                "data": ExpenseSerializer(expense).data,
                "anomaly": anomaly
            }, status=201)

        return Response(serializer.errors, status=400)


# =========================
# SINGLE EXPENSE
# =========================
@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def expense_detail(request, pk):

    try:
        expense = Expense.objects.get(pk=pk, user=request.user)
    except Expense.DoesNotExist:
        return Response({"error": "Not found"}, status=404)

    if request.method == 'GET':
        return Response(ExpenseSerializer(expense).data)

    elif request.method == 'PUT':
        serializer = ExpenseSerializer(expense, data=request.data)

        if serializer.is_valid():
            updated = serializer.save()

            # ✅ FIX: DO NOT OVERRIDE CATEGORY
            updated.type = "Expense"
            updated.save()

            return Response(ExpenseSerializer(updated).data)

        return Response(serializer.errors, status=400)

    elif request.method == 'DELETE':
        expense.delete()
        return Response({"message": "Deleted successfully"}, status=204)


# =========================
# CSV UPLOAD
# =========================
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_csv(request):
    try:
        file = request.FILES.get('file')

        if not file:
            return Response({"error": "No file uploaded"}, status=400)

        df = pd.read_csv(file)

        required_columns = ['amount', 'category', 'date']
        if not all(col in df.columns for col in required_columns):
            return Response({"error": "Invalid CSV format"}, status=400)

        saved, skipped = 0, 0

        for _, row in df.iterrows():
            try:
                amount = pd.to_numeric(row['amount'], errors='coerce')
                date = pd.to_datetime(row['date'], errors='coerce')

                if pd.isna(amount) or pd.isna(date):
                    skipped += 1
                    continue

                # ✅ FIX: KEEP CATEGORY FROM CSV (no override)
                category = str(row['category']).strip().lower()
                tx_type = "Expense"

                Expense.objects.create(
                    user=request.user,
                    title=row.get('notes', 'No Title'),
                    amount=amount,
                    category=category,
                    type=tx_type,
                    date=date.date()
                )

                saved += 1

            except Exception as e:
                skipped += 1

        return Response({
            "message": "CSV processed",
            "saved": saved,
            "skipped": skipped
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)


# =========================
# DOWNLOAD CSV
# =========================
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def download_csv(request):

    expenses = Expense.objects.filter(user=request.user)

    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="expenses.csv"'

    writer = csv.writer(response)
    writer.writerow(['Title', 'Amount', 'Category', 'Type', 'Date'])

    for e in expenses:
        writer.writerow([e.title, e.amount, e.category, e.type, e.date])

    return response


# =========================
# INSIGHTS
# =========================
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def insights(request):

    expenses = Expense.objects.filter(user=request.user, type="Expense")

    total_expense = expenses.aggregate(total=Sum('amount'))['total'] or 0

    monthly = (
        expenses.annotate(month=TruncMonth('date'))
        .values('month')
        .annotate(total=Sum('amount'))
        .order_by('month')
    )

    monthly_list = list(monthly)

    days = expenses.count() or 1
    daily_avg = total_expense / days

    top_category = (
        expenses.values('category')
        .annotate(total=Sum('amount'))
        .order_by('-total')
        .first()
    )

    insights_cards = []

    # 🔹 1. DAILY SPENDING INSIGHT
    if daily_avg > 0:
        save_per_tx = int(daily_avg * 0.2)
        monthly_saving = int(save_per_tx * days)

        insights_cards.append({
            "title": "High Daily Spending",
            "description": f"You spend around ₹{int(daily_avg)} per transaction.",
            "saving": monthly_saving,
            "action_plan": {
                "immediate_action": {
                    "label": "Do This Now",
                    "step": f"Reduce ₹{save_per_tx} from your next few transactions to control daily expenses."
                },
                "behavioral_change": {
                    "label": "Build This Habit",
                    "step": f"Limit each expense to ₹{int(daily_avg - save_per_tx)} and track daily spending weekly."
                },
                "financial_target": {
                    "label": "Your Goal This Month",
                    "step": f"Save ₹{monthly_saving} in the next 30 days by reducing small daily costs."
                },
                "expected_outcome": {
                    "saving_amount": monthly_saving,
                    "saving_display": f"₹{monthly_saving:,} saved this month",
                    "timeframe": "30 days"
                }
            }
        })

    # 🔹 2. TOP CATEGORY INSIGHT
    if top_category:
        category_name = top_category['category']
        category_total = int(top_category['total'])

        save_amount = int(category_total * 0.1)

        insights_cards.append({
            "title": f"{category_name} Dominates",
            "description": f"You spent ₹{category_total} on {category_name}, the highest among all categories.",
            "saving": save_amount,
            "action_plan": {
                "immediate_action": {
                    "label": "Do This Now",
                    "step": f"Cut ₹{save_amount} from your {category_name.lower()} expenses starting today."
                },
                "behavioral_change": {
                    "label": "Build This Habit",
                    "step": f"Set a weekly limit for {category_name.lower()} spending to control excess usage."
                },
                "financial_target": {
                    "label": "Your Goal This Month",
                    "step": f"Reduce ₹{save_amount} in {category_name.lower()} expenses within 30 days."
                },
                "expected_outcome": {
                    "saving_amount": save_amount,
                    "saving_display": f"₹{save_amount:,} saved this month",
                    "timeframe": "30 days"
                }
            }
        })

    # 🔹 3. MONTHLY TREND INSIGHT
    if len(monthly_list) >= 2:
        last = monthly_list[-1]['total']
        prev = monthly_list[-2]['total']

        if last > prev:
            diff = int(last - prev)

            insights_cards.append({
                "title": "Spending Increased",
                "description": f"Your spending increased by ₹{diff} compared to last month.",
                "saving": int(diff * 0.5),
                "action_plan": {
                    "immediate_action": {
                        "label": "Do This Now",
                        "step": f"Cut ₹{int(diff * 0.2)} immediately from unnecessary expenses."
                    },
                    "behavioral_change": {
                        "label": "Build This Habit",
                        "step": "Review your expenses weekly and remove non-essential spending."
                    },
                    "financial_target": {
                        "label": "Your Goal This Month",
                        "step": f"Reduce ₹{diff} extra spending within the next 30 days."
                    },
                    "expected_outcome": {
                        "saving_amount": int(diff * 0.5),
                        "saving_display": f"₹{int(diff * 0.5):,} saved this month",
                        "timeframe": "30 days"
                    }
                }
            })

    # 🔹 4. FREQUENCY INSIGHT
    if days > 20:
        freq_save = int(total_expense * 0.05)

        insights_cards.append({
            "title": "Frequent Spending",
            "description": "You are making many transactions frequently.",
            "saving": freq_save,
            "action_plan": {
                "immediate_action": {
                    "label": "Do This Now",
                    "step": f"Reduce 1-2 unnecessary transactions today to save around ₹{freq_save//10}."
                },
                "behavioral_change": {
                    "label": "Build This Habit",
                    "step": "Plan purchases in advance and avoid frequent small spends."
                },
                "financial_target": {
                    "label": "Your Goal This Month",
                    "step": f"Save ₹{freq_save} in 30 days by reducing transaction frequency."
                },
                "expected_outcome": {
                    "saving_amount": freq_save,
                    "saving_display": f"₹{freq_save:,} saved this month",
                    "timeframe": "30 days"
                }
            }
        })

    return Response({
        "total_expense": total_expense,
        "daily_average": int(daily_avg),
        "insights": insights_cards
    })
   
# =========================
# ✅ PROFILE API (ONLY ADDITION)
# =========================
@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    profile, created = UserProfile.objects.get_or_create(user=request.user)

    if request.method == 'GET':
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)

    elif request.method == 'PUT':
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
    
# =========================
# ✅ ACTION PLAN GENERATION
# =========================

@api_view(['POST'])
def generate_action_plan(request):
    title = request.data.get('title', '')
    description = request.data.get('description', '')
    impact = request.data.get('impact', '')

    steps = [
        f"Analyze spending related to {title}",
        f"Reduce expenses based on: {description[:60]}",
        "Set a strict weekly budget",
        "Track expenses daily using the app"
    ]

    return Response({
        "steps": steps,
        "impact": impact or "Improve savings",
        "timeline": "Start this week"
    })