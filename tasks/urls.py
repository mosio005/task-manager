from django.urls import path, include
from . import views
from rest_framework.routers import DefaultRouter
from .views import TaskViewSet, TaskCommentViewSet


router = DefaultRouter()

router.register(r'tasks', TaskViewSet, basename='tasks')
router.register(r'comments', TaskCommentViewSet, basename='comments')


urlpatterns = [

    path('', views.dashboard_page, name='dashboard'),
    
    path('', include(router.urls)),

    path('detail/<int:pk>/', views.task_detail_page, name='task-detail')
]