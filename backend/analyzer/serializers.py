from rest_framework import serializers
from .models import Expense, UserProfile


class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = '__all__'
        read_only_fields = ['user']


# ✅ FIXED USER PROFILE SERIALIZER
class UserProfileSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = UserProfile
        fields = ['id', 'name', 'avatar', 'monthly_budget', 'region', 'currency']