from django.urls import path
from . import views
from .views import RegisterView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView



urlpatterns = [
    path(
        'token/', 
        TokenObtainPairView.as_view(), 
        name='token-obtain-pair'
    ),

    path(
        'token/refresh/',
        TokenRefreshView.as_view(),
        name='refresh-token'
    ),


    path(
        'register/',
        RegisterView.as_view(),
        name='register'
    ),

    path('login/', views.login_page, name='login'),
    path('register/page/', views.register_page, name='register-page'),
]