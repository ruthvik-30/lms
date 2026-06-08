from django.contrib import admin
from .models import Course, Chapter, Enrollment


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ['title', 'instructor', 'student_count', 'chapter_count', 'created_at']
    list_filter = ['instructor']
    search_fields = ['title', 'description']


@admin.register(Chapter)
class ChapterAdmin(admin.ModelAdmin):
    list_display = ['title', 'course', 'is_public', 'order', 'created_at']
    list_filter = ['is_public', 'course']
    search_fields = ['title']


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['student', 'course', 'enrolled_at']
