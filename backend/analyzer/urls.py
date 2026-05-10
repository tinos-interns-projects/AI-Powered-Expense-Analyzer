from django.urls import path
from .views import (
    register_view,
    login,
    expenses,
    expense_detail,
    upload_csv,
    download_csv,
    insights,
    profile_view
)

urlpatterns = [
    # Auth
    path('auth/register/', register_view, name='register'),
    path('auth/login/', login, name='login'),

    # Expenses
    path('expenses/', expenses, name='expenses'),
    path('expenses/<int:pk>/', expense_detail, name='expense_detail'),

    # CSV
    path('upload-csv/', upload_csv, name='upload_csv'),
    path('download-csv/', download_csv, name='download_csv'),

    # Insights
    path('insights/', insights, name='insights'),

    # Profile
    path('profile/', profile_view, name='profile'),
]