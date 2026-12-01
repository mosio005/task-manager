from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny

from .serializers import RegisterSerializer

class RegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "ثبت نام موفقیت آمیز بود"}, status=status.HTTP_201_CREATED)



def login_page(request):
    return render(request, 'taskmanager/login.html')

def register_page(request):
    return render(request, 'taskmanager/register.html')

