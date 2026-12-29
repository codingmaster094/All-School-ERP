'use client';

import { useState } from 'react';
import { Save } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  Button,
  Select,
  Input,
  Card,
  CardContent,
  useToast,
} from '@/components/ui';
import { INITIAL_MARKS_STUDENTS } from '@/services/teacherService';

export default function TeacherMarksPage() {
  const { toast } = useToast();
  const [selectedClass, setSelectedClass] = useState('Class 10 - A');
  const [selectedExam, setSelectedExam] = useState('Unit Test 3');
  const [students, setStudents] = useState(INITIAL_MARKS_STUDENTS);

  const updateMarks = (id, value) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, obtained: value } : s))
    );
  };

  const handleSave = () => {
    toast({
      title: 'Marks saved',
      description: `${selectedExam} marks updated for ${selectedClass}.`,
      variant: 'success',
    });
  };

  return (
    <AppShell role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Marks Entry
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter and update student exam marks
            </p>
          </div>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4" />
            Save Marks
          </Button>
        </div>

        <Card>
          <CardContent className="pt-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select
                label="Class & Section"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                options={[
                  { value: 'Class 10 - A', label: 'Class 10 - A' },
                  { value: 'Class 10 - B', label: 'Class 10 - B' },
                  { value: 'Class 9 - B', label: 'Class 9 - B' },
                ]}
              />
              <Select
                label="Exam"
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                options={[
                  { value: 'Unit Test 3', label: 'Unit Test 3 (Max 50)' },
                  { value: 'Half Yearly', label: 'Half Yearly (Max 100)' },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-2.5">
          {students.map((student) => (
            <div
              key={student.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-3.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {student.rollNo}. {student.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  Max Marks: {student.maxMarks}
                </p>
              </div>
              <div className="w-24 shrink-0">
                <Input
                  type="number"
                  min="0"
                  max={student.maxMarks}
                  value={student.obtained}
                  onChange={(e) => updateMarks(student.id, e.target.value)}
                  aria-label={`Marks for ${student.name}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
