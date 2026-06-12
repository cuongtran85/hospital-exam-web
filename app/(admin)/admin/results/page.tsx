"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  getExams,
  getSubmissionsByExam,
  getSubmissionById,
  getDepartmentStats,
  Exam,
  Submission,
} from "@/lib/firebase/firestore";
import { formatDate, formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Search,
  Eye,
  BarChart3,
  Users,
  ArrowLeft,
  X,
  CheckCircle,
  XCircle,
  FileText,
} from "lucide-react";
import Link from "next/link";

const CHART_COLORS = ["#5cb4e4", "#2980b9", "#e74c3c", "#27ae60", "#f39c12", "#9b59b6", "#1abc9c", "#e67e22"];

export default function AdminResultsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const examIdParam = searchParams.get("examId");
  const detailId = searchParams.get("detail");

  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>("");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [deptStats, setDeptStats] = useState<unknown[]>([]);
  const [detailSubmission, setDetailSubmission] = useState<Submission | null>(null);
  const [detailExam, setDetailExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const e = await getExams();
        setExams(e);
        if (examIdParam) {
          setSelectedExamId(examIdParam);
        } else if (e.length > 0) {
          setSelectedExamId(e[0].id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [examIdParam]);

  useEffect(() => {
    if (!selectedExamId) return;
    const load = async () => {
      try {
        const [subs, stats, exam] = await Promise.all([
          getSubmissionsByExam(selectedExamId),
          getDepartmentStats(selectedExamId),
          Promise.resolve(exams.find((e) => e.id === selectedExamId)),
        ]);
        setSubmissions(subs);
        setDeptStats(stats);
        setDetailExam(exam ?? null);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [selectedExamId, exams]);

  useEffect(() => {
    if (!detailId) return;
    setDetailLoading(true);
    const load = async () => {
      try {
        const sub = await getSubmissionById(detailId);
        setDetailSubmission(sub);
      } catch (err) {
        console.error(err);
      } finally {
        setDetailLoading(false);
      }
    };
    load();
  }, [detailId]);

  const handleBack = () => {
    router.push("/admin/results");
    setDetailSubmission(null);
  };

  const handleClose = () => {
    router.push("/admin/results" + (selectedExamId ? `?examId=${selectedExamId}` : ""));
    setDetailSubmission(null);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (detailSubmission && detailExam) {
    return <SubmissionDetailView
      submission={detailSubmission}
      exam={detailExam}
      onBack={handleBack}
      onClose={handleClose}
    />;
  }

  const selectedExam = exams.find((e) => e.id === selectedExamId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary">Kết quả & Thống kê</h1>
        <p className="text-sm text-muted-foreground">Xem kết quả bài thi và thống kê theo khoa</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="w-80 space-y-1">
          <Label>Chọn bộ đề</Label>
          <Select value={selectedExamId} onValueChange={setSelectedExamId}>
            <SelectTrigger>
              <SelectValue placeholder="-- Chọn bộ đề --" />
            </SelectTrigger>
            <SelectContent>
              {exams.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.title} ({e.dateString})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-primary/10 p-3">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary">{submissions.length}</p>
              <p className="text-sm text-muted-foreground">Lượt nộp bài</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-secondary/10 p-3">
              <BarChart3 className="h-6 w-6 text-secondary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary">
                {selectedExam?.questions.length ?? 0}
              </p>
              <p className="text-sm text-muted-foreground">Tổng câu hỏi</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-green-100 p-3">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary">
                {submissions.length > 0
                  ? Math.round(
                      (submissions.reduce((s, n) => s + n.score, 0) /
                        submissions.reduce((s, n) => s + n.totalMultiChoice, 0)) *
                        100
                    )
                  : 0}
                %
              </p>
              <p className="text-sm text-muted-foreground">Tỷ lệ đúng TB</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Thống kê theo Khoa / Phòng</CardTitle>
          </CardHeader>
          <CardContent>
            {deptStats.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={deptStats as never[]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="departmentName" tick={{ fontSize: 12 }} interval={0} angle={-20} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 12 }} unit="%" />
                  <Tooltip formatter={(value: number) => [`${value.toFixed(1)}%`, "Tỷ lệ đúng"]} />
                  <Bar dataKey="avgScore">
                    {(deptStats as { departmentId: string }[]).map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-[250px] text-muted-foreground">
                <BarChart3 className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm">Chưa có dữ liệu nộp bài</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bảng thống kê chi tiết</CardTitle>
          </CardHeader>
          <CardContent>
            {deptStats.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Khoa / Phòng</TableHead>
                    <TableHead className="text-right">Số lượt thi</TableHead>
                    <TableHead className="text-right">Điểm TB</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(deptStats as { departmentId: string; departmentName: string; totalSubmissions: number; avgScore: number }[]).map((s) => (
                    <TableRow key={s.departmentId}>
                      <TableCell className="font-medium">{s.departmentName}</TableCell>
                      <TableCell className="text-right">{s.totalSubmissions}</TableCell>
                      <TableCell className="text-right font-semibold">
                        {s.avgScore.toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Chưa có dữ liệu</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Danh sách người dùng đã nộp bài</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Người dùng</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Khoa / Phòng</TableHead>
                <TableHead className="text-right">Điểm</TableHead>
                <TableHead>Thời gian nộp</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Chưa có ai nộp bài cho bộ đề này.
                  </TableCell>
                </TableRow>
              ) : (
                submissions.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium">{sub.userFullName}</TableCell>
                    <TableCell className="text-muted-foreground">{sub.userEmail}</TableCell>
                    <TableCell>{sub.departmentName}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {sub.score}/{sub.totalMultiChoice}
                      <span className="ml-1 text-muted-foreground text-xs">
                        ({sub.totalMultiChoice > 0
                          ? Math.round((sub.score / sub.totalMultiChoice) * 100)
                          : 0}
                        %)
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {formatDateTime(sub.submittedAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push(`/admin/results?examId=${selectedExamId}&detail=${sub.id}`)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Xem chi tiết
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function SubmissionDetailView({
  submission,
  exam,
  onBack,
  onClose,
}: {
  submission: Submission;
  exam: Exam;
  onBack: () => void;
  onClose: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Chi tiết bài nộp</h1>
          <p className="text-sm text-muted-foreground">
            {submission.userFullName} — {submission.examTitle}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{submission.departmentName}</span>
          <span>•</span>
          <span>{formatDateTime(submission.submittedAt)}</span>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Điểm số</CardTitle>
            <Badge className="text-sm">
              {submission.score}/{submission.totalMultiChoice} trắc nghiệm đúng
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {exam.questions.filter((q) => q.type === "checkbox").map((q, idx) => {
              const userAnswer = submission.answers[q.questionId]?.selectedOptions ?? [];
              const correct = q.correctAnswers;
              const isCorrect =
                userAnswer.length === correct.length &&
                userAnswer.every((v) => correct.includes(v));

              return (
                <div
                  key={q.questionId}
                  className={`rounded-lg border p-4 ${
                    isCorrect ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        Câu {idx + 1}: {q.content}
                      </p>
                      <div className="mt-2 space-y-1">
                        {q.options.map((opt, oIdx) => {
                          const isUserSelected = userAnswer.includes(String(oIdx));
                          const isCorrectOption = correct.includes(String(oIdx));
                          let optClass = "text-muted-foreground";
                          if (isCorrectOption) optClass = "text-green-700 font-medium";
                          else if (isUserSelected) optClass = "text-red-700 line-through";

                          return (
                            <p key={oIdx} className={`text-sm ${optClass}`}>
                              {opt.label}
                              {isCorrectOption && " ✓"}
                              {isUserSelected && !isCorrectOption && " ✗"}
                            </p>
                          );
                        })}
                      </div>
                      {!isCorrect && (
                        <p className="mt-1 text-xs text-green-700 font-medium">
                          Đáp án đúng:{" "}
                          {correct.map((c) => q.options[parseInt(c)]?.label).join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {exam.questions.filter((q) => q.type === "essay").length > 0 && (
              <div className="space-y-3">
                <h3 className="font-medium text-secondary">Câu hỏi tự luận</h3>
                {exam.questions
                  .filter((q) => q.type === "essay")
                  .map((q, idx) => {
                    const essayAnswer = submission.answers[q.questionId]?.essayText ?? "";
                    return (
                      <div key={q.questionId} className="rounded-lg border p-4">
                        <p className="text-sm font-medium mb-2">
                          Câu {idx + 1}: {q.content}
                        </p>
                        <div className="rounded-md bg-muted/50 p-3 min-h-[80px]">
                          <p className="text-sm whitespace-pre-wrap">
                            {essayAnswer || "(Chưa trả lời)"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Quay lại
        </Button>
        <Button variant="secondary" onClick={onClose}>
          <X className="h-4 w-4 mr-1" />
          Thoát
        </Button>
      </div>
    </div>
  );
}
