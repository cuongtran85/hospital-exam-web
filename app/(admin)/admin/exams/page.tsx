"use client";

import { useEffect, useState } from "react";
import {
  getExams,
  getQuestions,
  getDepartments,
  getUsers,
  createExam,
  publishExam,
  unpublishExam,
  deleteExam,
  Exam,
  Question,
  Department,
  UserRecord,
} from "@/lib/firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { BookPlus, Plus, Edit, Trash2, Search, Send, Eye } from "lucide-react";
import { ExamInput } from "@/lib/validations";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { examSchema } from "@/lib/validations";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export default function AdminExamsPage() {
  const { toast } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<ExamInput>({
    resolver: zodResolver(examSchema),
    defaultValues: { title: "", dateString: "", targetType: "all", questionIds: [] },
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [e, q, d, u] = await Promise.all([
        getExams(),
        getQuestions(),
        getDepartments(),
        getUsers(),
      ]);
      setExams(e);
      setQuestions(q);
      setDepartments(d);
      setUsers(u);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    reset({
      title: "",
      dateString: new Date().toISOString().split("T")[0],
      targetType: "all",
      questionIds: [],
    });
    setShowDialog(true);
  };

  const onSubmit = async (data: ExamInput) => {
    setSaving(true);
    try {
      const selectedQuestions = data.questionIds.map((qId) => {
        const q = questions.find((q) => q.id === qId);
        return {
          questionId: qId,
          content: q?.content ?? "",
          type: q?.type ?? "checkbox",
          options: q?.options ?? [],
          correctAnswers: q?.correctAnswers ?? [],
        };
      });

      await createExam({
        title: data.title,
        dateString: data.dateString,
        status: "draft",
        targetType: data.targetType,
        targetDepartments: data.targetDepartments ?? [],
        targetUsers: data.targetUsers ?? [],
        questions: selectedQuestions,
      });

      toast({ title: "Đã tạo bộ đề" });
      setShowDialog(false);
      loadData();
    } catch (err) {
      toast({ title: "Lỗi", description: "Không thể tạo bộ đề.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const onPublish = async (exam: Exam) => {
    try {
      if (exam.status === "published") {
        await unpublishExam(exam.id);
        toast({ title: "Đã hủy công bố bộ đề" });
      } else {
        await publishExam(exam.id);
        toast({ title: "Đã công bố bộ đề" });
      }
      loadData();
    } catch (err) {
      toast({ title: "Lỗi", variant: "destructive" });
    }
  };

  const onDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteExam(deleteTarget.id);
      toast({ title: "Đã xóa bộ đề" });
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast({ title: "Lỗi", variant: "destructive" });
    }
  };

  const filtered = exams.filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase())
  );

  const selectedQuestionIds = watch("questionIds") ?? [];
  const selectedTargetType = watch("targetType");
  const selectedDepartments = watch("targetDepartments") ?? [];
  const selectedUsers = watch("targetUsers") ?? [];

  const toggleQuestion = (id: string) => {
    const current = selectedQuestionIds;
    setValue(
      "questionIds",
      current.includes(id) ? current.filter((v) => v !== id) : [...current, id]
    );
  };

  const toggleDepartment = (id: string) => {
    const current = selectedDepartments;
    setValue(
      "targetDepartments",
      current.includes(id) ? current.filter((v) => v !== id) : [...current, id]
    );
  };

  const toggleUser = (id: string) => {
    const current = selectedUsers;
    setValue(
      "targetUsers",
      current.includes(id) ? current.filter((v) => v !== id) : [...current, id]
    );
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Quản lý bộ đề thi</h1>
          <p className="text-sm text-muted-foreground">Tổng cộng {exams.length} bộ đề</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" />
          Tạo bộ đề mới
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Tìm kiếm bộ đề..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tiêu đề</TableHead>
                <TableHead>Ngày thi</TableHead>
                <TableHead>Số câu</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Đối tượng</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    <BookPlus className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Chưa có bộ đề nào.</p>
                    <Button variant="link" onClick={openCreate}>Tạo bộ đề đầu tiên</Button>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((exam) => (
                  <TableRow key={exam.id}>
                    <TableCell className="font-medium">{exam.title}</TableCell>
                    <TableCell>{formatDate(exam.dateString)}</TableCell>
                    <TableCell>{exam.questions.length}</TableCell>
                    <TableCell>
                      <Badge
                        variant={exam.status === "published" ? "default" : "outline"}
                      >
                        {exam.status === "published" ? "Đã công bố" : "Bản nháp"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground capitalize">
                      {exam.targetType === "all"
                        ? "Tất cả"
                        : exam.targetType === "departments"
                        ? `Theo khoa (${exam.targetDepartments.length})`
                        : `Theo người (${exam.targetUsers.length})`}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Link href={`/admin/results?examId=${exam.id}`}>
                          <Button variant="ghost" size="icon" title="Xem kết quả">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onPublish(exam)}
                          title={exam.status === "published" ? "Hủy công bố" : "Công bố"}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(exam)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={(open) => !open && setShowDialog(false)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tạo bộ đề thi mới</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Tiêu đề bộ đề</Label>
                <Input
                  {...register("title")}
                  placeholder="Bộ đề kiểm tra ngày..."
                  className={errors.title ? "border-destructive" : ""}
                />
                {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Ngày thi</Label>
                <Input
                  type="date"
                  {...register("dateString")}
                  className={errors.dateString ? "border-destructive" : ""}
                />
                {errors.dateString && <p className="text-xs text-destructive">{errors.dateString.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Đối tượng được phép thi</Label>
              <Select
                value={selectedTargetType}
                onValueChange={(v) => setValue("targetType", v as "all" | "departments" | "users")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả mọi người</SelectItem>
                  <SelectItem value="departments">Theo Khoa / Phòng</SelectItem>
                  <SelectItem value="users">Theo từng người</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedTargetType === "departments" && (
              <div className="space-y-2">
                <Label>Chọn Khoa / Phòng</Label>
                <div className="grid gap-2 max-h-40 overflow-y-auto border rounded-md p-3">
                  {departments.map((d) => (
                    <div key={d.id} className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedDepartments.includes(d.id)}
                        onCheckedChange={() => toggleDepartment(d.id)}
                      />
                      <Label className="cursor-pointer">{d.name}</Label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedTargetType === "users" && (
              <div className="space-y-2">
                <Label>Chọn người được thi</Label>
                <div className="grid gap-2 max-h-40 overflow-y-auto border rounded-md p-3">
                  {users.map((u) => (
                    <div key={u.id} className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedUsers.includes(u.id)}
                        onCheckedChange={() => toggleUser(u.id)}
                      />
                      <Label className="cursor-pointer">
                        {u.fullName} ({u.departmentName})
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>
                Chọn câu hỏi ({selectedQuestionIds.length} đã chọn)
              </Label>
              <div className="grid gap-2 max-h-60 overflow-y-auto border rounded-md p-3">
                {questions.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Chưa có câu hỏi nào. <Link href="/admin/questions" className="text-primary">Tạo câu hỏi</Link>
                  </p>
                ) : (
                  questions.map((q) => (
                    <div key={q.id} className="flex items-start gap-2">
                      <Checkbox
                        checked={selectedQuestionIds.includes(q.id)}
                        onCheckedChange={() => toggleQuestion(q.id)}
                        className="mt-1"
                      />
                      <Label className="cursor-pointer flex-1 text-sm line-clamp-2">
                        {q.content}
                        <span className="ml-2 text-xs text-muted-foreground">
                          ({q.type === "checkbox" ? "TN" : "TL"})
                        </span>
                      </Label>
                    </div>
                  ))
                )}
              </div>
              {errors.questionIds && (
                <p className="text-xs text-destructive">{errors.questionIds.message}</p>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Hủy</Button>
              <Button type="submit" disabled={saving}>{saving ? "Đang tạo..." : "Tạo bộ đề (nháp)"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn xóa bộ đề <strong>{deleteTarget?.title}</strong>? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={onDelete} className="bg-destructive hover:bg-destructive/90">Xóa</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
