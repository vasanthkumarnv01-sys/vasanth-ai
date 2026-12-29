from django.contrib import admin
from django.urls import path
from chat.views import chat_view, health_view

urlpatterns = [path('admin/', admin.site.urls), path('api/health/', health_view), path('api/chat/', chat_view)]
