from django.urls import path
from .views import (
    RegisterView,
    LoginView,
    ThrottledTokenRefreshView,
    ThrottledTokenVerifyView,
    MeView,
    UserListView,
    UserUpdateView,
)

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='auth_register'),
    path('auth/login/', LoginView.as_view(), name='auth_login'),
    path('auth/token/refresh/', ThrottledTokenRefreshView.as_view(), name='token_refresh'),
    path('auth/token/verify/', ThrottledTokenVerifyView.as_view(), name='token_verify'),
    path('auth/me/', MeView.as_view(), name='auth_me'),
    
    path('users/', UserListView.as_view(), name='user_list'),
    path('users/<int:id>/', UserUpdateView.as_view(), name='user_update'),
]