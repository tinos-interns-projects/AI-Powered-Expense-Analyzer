"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
"""
URL configuration for backend project.
"""

from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView

from analyzer.views import (
    login_page,
    signup_page,
    dashboard_page,
    upload_page,
    test_page,
    generate_action_plan
    
)

urlpatterns = [
    path('admin/', admin.site.urls),

    # Frontend pages
    path('', login_page, name='login_page'),
    path('signup/', signup_page, name='signup_page'),
    path('dashboard/', dashboard_page, name='dashboard_page'),
    path('upload/', upload_page, name='upload_page'),
    path('test/', test_page, name='test_page'),

    # API
    path('api/', include('analyzer.urls')),

    # JWT
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('generate-action-plan/', generate_action_plan),
]