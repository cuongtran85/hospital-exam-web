"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { getPublishedExamForToday, getSubmission, Exam, Submission } from "@/lib/firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Clock, BookOpen, CheckCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export default function UserDashboardPage() {
  const { user, userProfile } = useAuth();
  const [exam, setExam] = useState<Exam | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !userProfile) return;
    const load = async () => {
      try {
        const todayExam = await getPublishedExamForToday();
        setExam(todayExam);
        if (todayExam) {
          const sub = await getSubmission(todayExam.id, user.uid);
          setSubmission(sub);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, userProfile]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  const hasCompletedToday = !!submission;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-secondary">
          Xin chào, {userProfile?.fullName}!
        </h1>
        <p className="text-muted-foreground">
          Khoa: <span className="font-medium text-secondary">{userProfile?.departmentName}</span>
        </p>
      </div>

      {exam ? (
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2 border-l-4 border-l-primary">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">Bộ đề hôm nay</CardTitle>
                {hasCompletedToday ? (
                  <Badge variant="secondary" className="gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Đã hoàn thành
                  </Badge>
                ) : (
                  <Badge className="gap-1 animate-pulse">
                    <AlertCircle className="h-3 w-3" />
                    Chưa làm
                  </Badge>
                )}
              </div>
              <CardDescription>{exam.title}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDate(exam.dateString)}
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  {exam.questions.length} câu hỏi
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {exam.questions.filter((q) => q.type === "checkbox").length} trắc nghiệm /{" "}
                  {exam.questions.filter((q) => q.type === "essay").length} tự luận
                </div>
              </div>
              {hasCompletedToday ? (
                <div className="rounded-md bg-green-50 p-4 border border-green-200">
                  <p className="font-medium text-green-700">
                    Bạn đã hoàn thành bài thi hôm nay!
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    Điểm: {submission!.score}/{submission!.totalMultiChoice} trắc nghiệm đúng
                  </p>
                  <Link href="/dashboard/result">
                    <Button variant="outline" className="mt-3 border-green-300 text-green-700 hover:bg-green-100">
                      Xem chi tiết kết quả
                    </Button>
                  </Link>
                </div>
              ) : (
                <Link href="/dashboard/exam">
                  <Button size="lg" className="gap-2">
                    <BookOpen className="h-4 w-4" />
                    Bắt đầu làm bài thi
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Thông tin bài thi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Ngày thi</span>
                <span className="font-medium">{formatDate(exam.dateString)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tổng số câu</span>
                <span className="font-medium">{exam.questions.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Trắc nghiệm</span>
                <span className="font-medium">
                  {exam.questions.filter((q) => q.type === "checkbox").length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tự luận</span>
                <span className="font-medium">
                  {exam.questions.filter((q) => q.type === "essay").length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Đối tượng</span>
                <span className="font-medium capitalize">
                  {exam.targetType === "all"
                    ? "Tất cả"
                    : exam.targetType === "departments"
                    ? "Theo khoa"
                    : "Theo cá nhân"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 rounded-full bg-muted p-4">
              <BookOpen className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-secondary">Không có bài thi hôm nay</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Hiện tại chưa có bộ đề nào được công bố cho ngày hôm nay. Vui lòng quay lại sau.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
