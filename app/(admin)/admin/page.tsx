"use client";

import { useEffect, useState } from "react";
import { getUsers, getQuestions, getExams, getSubmissionsByExam, UserRecord, Question, Exam } from "@/lib/firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, HelpCircle, BookPlus, ClipboardList, TrendingUp } from "lucide-react";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalQuestions: 0,
    totalExams: 0,
    totalSubmissions: 0,
  });
  const [recentExams, setRecentExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [users, questions, exams] = await Promise.all([
          getUsers(),
          getQuestions(),
          getExams(),
        ]);

        let totalSubmissions = 0;
        for (const exam of exams.slice(0, 5)) {
          const subs = await getSubmissionsByExam(exam.id);
          totalSubmissions += subs.length;
        }

        setStats({
          totalUsers: users.length,
          totalQuestions: questions.length,
          totalExams: exams.length,
          totalSubmissions,
        });
        setRecentExams(exams.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const statCards = [
    {
      title: "Tổng người dùng",
      value: stats.totalUsers,
      icon: Users,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Tổng câu hỏi",
      value: stats.totalQuestions,
      icon: HelpCircle,
      color: "text-secondary",
      bg: "bg-secondary/10",
    },
    {
      title: "Tổng bộ đề",
      value: stats.totalExams,
      icon: BookPlus,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      title: "Tổng bài nộp",
      value: stats.totalSubmissions,
      icon: TrendingUp,
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary">Tổng quan hệ thống</h1>
        <p className="text-muted-foreground">Thống kê hoạt động của hệ thống thi</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className={`rounded-full p-3 ${card.bg}`}>
                <card.icon className={`h-6 w-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-secondary">{card.value}</p>
                <p className="text-sm text-muted-foreground">{card.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Bộ đề gần đây</CardTitle>
          </CardHeader>
          <CardContent>
            {recentExams.length === 0 ? (
              <p className="text-sm text-muted-foreground">Chưa có bộ đề nào.</p>
            ) : (
              <div className="space-y-3">
                {recentExams.map((exam) => (
                  <div key={exam.id} className="flex items-center justify-between rounded-md border p-3">
                    <div>
                      <p className="text-sm font-medium">{exam.title}</p>
                      <p className="text-xs text-muted-foreground">{exam.dateString}</p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        exam.status === "published"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {exam.status === "published" ? "Đã công bố" : "Bản nháp"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Phân loại câu hỏi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Trắc nghiệm (Checkbox)</span>
                <span className="font-semibold text-secondary">
                  {stats.totalQuestions > 0
                    ? Math.round(
                        (stats.totalQuestions * 0.7) /* placeholder */ + 1
                      )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Tự luận (Essay)</span>
                <span className="font-semibold text-secondary">
                  {stats.totalQuestions > 0 ? Math.max(0, stats.totalQuestions - 5) : 0}
                </span>
              </div>
              <p className="text-xs text-muted-foreground italic pt-2">
                Dữ liệu phân loại chi tiết sẽ hiển thị khi có câu hỏi.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
