from django.contrib.auth.models import User
from django.db import models


class Expense(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=255)
    amount = models.FloatField()
    category = models.CharField(max_length=100)
    type = models.CharField(max_length=20, default="Expense")
    date = models.DateField()

    def __str__(self):
        return f"{self.title} - ₹{self.amount}"


# ✅ USER PROFILE MODEL (used in profile_view)
class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    avatar = models.TextField(blank=True)
    monthly_budget = models.IntegerField(default=50000)
    region = models.CharField(max_length=50, default="India")
    currency = models.CharField(max_length=10, default="INR")

    def __str__(self):
        return self.user.username