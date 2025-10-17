

'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle, Search, FileDown, Megaphone, ArrowLeft, ShieldCheck, UserCog, Trash2, Edit } from 'lucide-react';
import { getMockData, saveMockData } from '@/lib/mock-data';
import Image from 'next/image';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import { Badge } from '@/components/ui/badge';
import { StudentManagement } from './student-management';
import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Teacher, Admin, Staff, Role } from '@/lib/types';
import { AddTeacherDialog, AddTeacherFormValues } from './add-teacher-dialog';
import { AddAdminDialog, AddAdminFormValues } from './add-admin-dialog';
import Link from 'next/link';
import { PromoteTeacherDialog } from './promote-teacher-dialog';
import { AddStaffDialog, AddStaffFormValues } from './add-staff-dialog';
import { ManageRoleDialog } from './manage-role-dialog';
import { adminNavLinks } from '@/lib/nav-links';
import { AddRoleDialog, AddRoleFormValues } from './add-role-dialog';

// In a real app, this would come from an auth context.
const MASTER_ADMIN_EMAIL = 'super.admin@example.com';

export default function ManageUsersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isMasterAdmin, setIsMasterAdmin] = useState(false);

  useEffect(() => {
    const data = getMockData();
    setTeachers(data.teachers);
    setAdmins(data.admins);
    setStaff(data.staff);
    setRoles(data.roles);

    const loggedInUserStr = localStorage.getItem('loggedInUser');
    if (loggedInUserStr) {
      try {
        const loggedInUser = JSON.parse(loggedInUserStr);
        setIsMasterAdmin(loggedInUser.email === MASTER_ADMIN_EMAIL);
      } catch (e) {
        console.error("Failed to parse loggedInUser", e);
      }
    }
  }, []);

  const [teacherSearch, setTeacherSearch] = useState('');
  const [staffSearch, setStaffSearch] = useState('');
  const { toast } = useToast();
  const [isTeacherFormOpen, setIsTeacherFormOpen] = useState(false);
  const [teacherToEdit, setTeacherToEdit] = useState<Teacher | null>(null);
  const [isAdminFormOpen, setIsAdminFormOpen] = useState(false);
  const [adminToEdit, setAdminToEdit] = useState<Admin | null>(null);
  const [isStaffFormOpen, setIsStaffFormOpen] = useState(false);
  const [staffToEdit, setStaffToEdit] = useState<Staff | null>(null);
  const [isPromoteDialogOpen, setIsPromoteDialogOpen] = useState(false);
  const [teacherToPromote, setTeacherToPromote] = useState<Teacher | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [roleToManage, setRoleToManage] = useState<Role | null>(null);
  const [isAddRoleDialogOpen, setIsAddRoleDialogOpen] = useState(false);

  const filteredTeachers = teachers.filter((teacher) =>
    teacher.name.toLowerCase().includes(teacherSearch.toLowerCase())
  );
  
  const filteredStaff = staff.filter((s) =>
    s.name.toLowerCase().includes(staffSearch.toLowerCase()) ||
    s.role.toLowerCase().includes(staffSearch.toLowerCase())
  );

  const handleExport = (format: 'csv' | 'pdf', userType: 'teachers' | 'staff') => {
    const data = userType === 'teachers' ? filteredTeachers : filteredStaff;
    toast({
      title: `Exporting ${userType} as ${format.toUpperCase()}`,
      description: `A ${format.toUpperCase()} file with all ${userType} is being generated.`,
    });
    console.log(`Exporting ${userType} as ${format}:`, data);
  };

  const handleResetPassword = (userName: string) => {
    toast({
      title: 'Password Reset Triggered',
      description: `A password reset link has been sent to ${userName}.`,
    });
  };

  const handleOpenAddTeacherDialog = () => {
    setTeacherToEdit(null);
    setIsTeacherFormOpen(true);
  };

  const handleOpenEditTeacherDialog = (teacher: Teacher) => {
    setTeacherToEdit(teacher);
    setIsTeacherFormOpen(true);
  };

  const handleDeleteTeacher = (teacherId: string) => {
    const updatedTeachers = teachers.filter((t) => t.id !== teacherId);
    setTeachers(updatedTeachers);
    saveMockData({ teachers: updatedTeachers });
    toast({
      title: 'Teacher Deleted',
      description: 'The teacher has been removed.',
    });
  };

  const handleTeacherFormSubmit = (formData: AddTeacherFormValues) => {
    const processFormData = (data: AddTeacherFormValues) => ({
      ...data,
      name: `${data.firstName} ${data.lastName}`,
      experience: Number(data.experience),
      salary: Number(data.salary),
      subjects: data.subjects.split(',').map((s) => s.trim()),
      assignedClasses: data.assignedClasses?.split(',').map((s) => s.trim()) || [],
    });
    
    if (teacherToEdit) {
      // Edit existing teacher
      const updatedTeachers = teachers.map((t) =>
          t.id === teacherToEdit.id
            ? {
                ...t, // Keep existing data like id and avatar
                ...processFormData(formData),
              }
            : t
        );
      setTeachers(updatedTeachers);
      saveMockData({ teachers: updatedTeachers });
      toast({
        title: 'Teacher Updated',
        description: 'Teacher details have been saved.',
      });
    } else {
      // Add new teacher
      const newTeacher: Teacher = {
        id: `T${Math.random().toString(36).substring(2, 7)}`,
        schoolId: 'SCH01', // Hardcoded for now
        avatar: `https://picsum.photos/seed/${Math.random()}/100/100`,
        ...processFormData(formData),
      };
      const updatedTeachers = [...teachers, newTeacher];
      setTeachers(updatedTeachers);
      saveMockData({ teachers: updatedTeachers });
      toast({
        title: 'Teacher Added',
        description: 'The new teacher has been added.',
      });
    }
    setTeacherToEdit(null);
  };

  const handleOpenAddAdminDialog = () => {
    setAdminToEdit(null);
    setIsAdminFormOpen(true);
  };

  const handleOpenEditAdminDialog = (admin: Admin) => {
    setAdminToEdit(admin);
    setIsAdminFormOpen(true);
  };

  const handleDeleteAdmin = (adminId: string) => {
    // Prevent master admin from being deleted
    const adminToDelete = admins.find(a => a.id === adminId);
    if (adminToDelete?.email === MASTER_ADMIN_EMAIL) {
      toast({
        variant: 'destructive',
        title: 'Action Not Allowed',
        description: 'The master administrator cannot be removed.',
      });
      return;
    }

    const updatedAdmins = admins.filter((a) => a.id !== adminId);
    setAdmins(updatedAdmins);
    saveMockData({ admins: updatedAdmins });
    toast({
      title: 'Admin Removed',
      description: 'The administrator has been removed.',
    });
  };

  const handleAdminFormSubmit = (formData: AddAdminFormValues) => {
    if (adminToEdit) {
      // Edit existing admin
      const updatedAdmins = admins.map((a) => (a.id === adminToEdit.id ? { ...a, ...formData, role: adminToEdit.role } : a));
      setAdmins(updatedAdmins);
      saveMockData({ admins: updatedAdmins });
      toast({
        title: 'Admin Updated',
        description: 'Administrator details have been saved.',
      });
    } else {
      // Add new admin
      const newAdmin: Admin = {
        id: `A${Math.random().toString(36).substring(2, 7)}`,
        schoolId: 'SCH01', // Hardcoded for now
        avatar: `https://picsum.photos/seed/${Math.random()}/100/100`,
        ...formData,
        role: 'Administrator', // Default role
      };
      const updatedAdmins = [...admins, newAdmin];
      setAdmins(updatedAdmins);
      saveMockData({ admins: updatedAdmins });
      toast({
        title: 'Admin Added',
        description: 'The new administrator has been added.',
      });
    }
    setAdminToEdit(null);
  };

  const handleOpenPromoteDialog = (teacher: Teacher) => {
    setTeacherToPromote(teacher);
    setIsPromoteDialogOpen(true);
  };

  const handleConfirmPromotion = () => {
    if (!teacherToPromote) return;

    if (admins.some(admin => admin.email === teacherToPromote.email)) {
      toast({
        variant: 'destructive',
        title: 'Already an Admin',
        description: `${teacherToPromote.name} is already an administrator.`,
      });
      setIsPromoteDialogOpen(false);
      return;
    }

    const newAdmin: Admin = {
      id: teacherToPromote.id,
      schoolId: teacherToPromote.schoolId,
      name: teacherToPromote.name,
      avatar: teacherToPromote.avatar,
      email: teacherToPromote.email,
      role: 'Administrator'
    };
    const updatedAdmins = [...admins, newAdmin];
    setAdmins(updatedAdmins);
    saveMockData({ admins: updatedAdmins });
    toast({
      title: 'Promotion Successful',
      description: `${teacherToPromote.name} has been promoted to an administrator.`,
    });
    setIsPromoteDialogOpen(false);
  };
  
  // Staff Handlers
  const handleOpenAddStaffDialog = () => {
    setStaffToEdit(null);
    setIsStaffFormOpen(true);
  };

  const handleOpenEditStaffDialog = (staffMember: Staff) => {
    setStaffToEdit(staffMember);
    setIsStaffFormOpen(true);
  };

  const handleDeleteStaff = (staffId: string) => {
    const updatedStaff = staff.filter((s) => s.id !== staffId);
    setStaff(updatedStaff);
    saveMockData({ staff: updatedStaff });
    toast({
      title: 'Staff Member Deleted',
      description: 'The staff member has been removed.',
    });
  };
  
  const handleStaffFormSubmit = (formData: AddStaffFormValues) => {
     const processFormData = (data: AddStaffFormValues) => ({
      ...data,
      name: `${data.firstName} ${data.lastName}`,
      salary: Number(data.salary),
    });

    if (staffToEdit) {
      const updatedStaff = staff.map((s) =>
          s.id === staffToEdit.id ? { ...s, ...processFormData(formData) } : s
        );
      setStaff(updatedStaff);
      saveMockData({ staff: updatedStaff });
      toast({
        title: 'Staff Updated',
        description: 'Staff member details have been saved.',
      });
    } else {
      const newStaffMember: Staff = {
        id: `STF${Math.random().toString(36).substring(2, 7)}`,
        schoolId: 'SCH01', // Hardcoded for now
        avatar: `https://picsum.photos/seed/${Math.random()}/100/100`,
        ...processFormData(formData),
      };
      const updatedStaff = [...staff, newStaffMember];
      setStaff(updatedStaff);
      saveMockData({ staff: updatedStaff });
      toast({
        title: 'Staff Member Added',
        description: 'The new staff member has been added.',
      });
    }
    setStaffToEdit(null);
  };

  const handleOpenRoleDialog = (role: Role) => {
    setRoleToManage(role);
    setIsRoleDialogOpen(true);
  }

  const handleSaveRolePermissions = (roleName: Role['name'], newPermissions: string[]) => {
    const updatedRoles = roles.map(r => r.name === roleName ? { ...r, permissions: newPermissions } : r);
    setRoles(updatedRoles);
    saveMockData({ roles: updatedRoles });
    toast({
      title: 'Role Updated',
      description: `Permissions for ${roleName} have been updated.`
    });
    setIsRoleDialogOpen(false);
  };

  const handleAddRoleSubmit = (data: AddRoleFormValues) => {
    if (roles.some(r => r.name.toLowerCase() === data.name.toLowerCase())) {
        toast({
            variant: 'destructive',
            title: 'Role Exists',
            description: `A role named "${data.name}" already exists.`,
        });
        return;
    }
    const newRole: Role = {
        name: data.name,
        permissions: data.permissions || [],
    };
    const updatedRoles = [...roles, newRole];
    setRoles(updatedRoles);
    saveMockData({ roles: updatedRoles });
    toast({
        title: 'Role Created',
        description: `The "${data.name}" role has been created.`,
    });
  };

  const handleDeleteRole = (roleNameToDelete: string) => {
    const updatedRoles = roles.filter(r => r.name !== roleNameToDelete);
    setRoles(updatedRoles);
    saveMockData({ roles: updatedRoles });
    toast({
      title: 'Role Deleted',
      description: `The role "${roleNameToDelete}" has been removed.`,
    });
  };


  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-headline text-3xl font-bold">User Management</h1>
           <Button variant="outline" asChild>
              <Link href="/admin/dashboard">
                <ArrowLeft className="mr-2" />
                Back to Dashboard
              </Link>
          </Button>
        </div>

        <Tabs defaultValue="students">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="teachers">Teachers</TabsTrigger>
            <TabsTrigger value="staff">Staff</TabsTrigger>
            <TabsTrigger value="admins">Admins</TabsTrigger>
            <TabsTrigger value="roles">Roles &amp; Permissions</TabsTrigger>
          </TabsList>
          <TabsContent value="students">
            <StudentManagement />
          </TabsContent>
          <TabsContent value="teachers">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Teachers</CardTitle>
                        <CardDescription>
                            Manage all {teachers.length} teacher accounts and their information.
                        </CardDescription>
                    </div>
                    <Button asChild>
                        <Link href="/admin/communication">
                            <Megaphone className="mr-2" />
                            Send Notice to Teachers
                        </Link>
                    </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-6 flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search teachers..."
                      className="pl-10"
                      value={teacherSearch}
                      onChange={(e) => setTeacherSearch(e.target.value)}
                    />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline">
                        <FileDown className="mr-2" />
                        Export
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleExport('csv', 'teachers')}>Export as CSV</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('pdf', 'teachers')}>Export as PDF</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button onClick={handleOpenAddTeacherDialog}>
                    <PlusCircle className="mr-2" />
                    Add Teacher
                  </Button>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="hidden w-[100px] sm:table-cell">
                        Image
                      </TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Subjects</TableHead>
                      <TableHead>Assigned Classes</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Email
                      </TableHead>
                      <TableHead>
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTeachers.map((teacher) => (
                      <TableRow key={teacher.id}>
                        <TableCell className="hidden sm:table-cell">
                          <Image
                            alt="Teacher avatar"
                            className="aspect-square rounded-md object-cover"
                            height="64"
                            src={teacher.avatar}
                            width="64"
                            data-ai-hint="person portrait"
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          {teacher.name}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {teacher.subjects.map((subject) => (
                              <Badge key={subject} variant="secondary">
                                {subject}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                           <div className="flex flex-wrap gap-1">
                            {teacher.assignedClasses.map((ac) => (
                              <Badge key={ac} variant="outline">
                                {ac}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {teacher.email}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                aria-haspopup="true"
                                size="icon"
                                variant="ghost"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                               <DropdownMenuItem asChild>
                                <Link href={`/admin/users/teachers/${teacher.id}`}>View Profile</Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  handleOpenEditTeacherDialog(teacher)
                                }
                              >
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive-foreground"
                                onClick={() => handleDeleteTeacher(teacher.id)}
                              >
                                Delete
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {isMasterAdmin && (
                                <DropdownMenuItem onClick={() => handleOpenPromoteDialog(teacher)}>
                                 Make Admin
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                onClick={() => handleResetPassword(teacher.name)}
                              >
                                Reset Password
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredTeachers.length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">
                    No teachers found.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
           <TabsContent value="staff">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>General Staff</CardTitle>
                        <CardDescription>
                            Manage all {staff.length} non-teaching staff members.
                        </CardDescription>
                    </div>
                     <Button asChild>
                        <Link href="/admin/communication">
                            <Megaphone className="mr-2" />
                            Send Notice to Staff
                        </Link>
                    </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-6 flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search by name or role..."
                      className="pl-10"
                      value={staffSearch}
                      onChange={(e) => setStaffSearch(e.target.value)}
                    />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline">
                        <FileDown className="mr-2" />
                        Export
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleExport('csv', 'staff')}>Export as CSV</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('pdf', 'staff')}>Export as PDF</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button onClick={handleOpenAddStaffDialog}>
                    <PlusCircle className="mr-2" />
                    Add Staff
                  </Button>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="hidden w-[100px] sm:table-cell">Image</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Contact Number</TableHead>
                      <TableHead>
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStaff.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="hidden sm:table-cell">
                          <Image
                            alt="Staff avatar"
                            className="aspect-square rounded-md object-cover"
                            height="64"
                            src={s.avatar}
                            width="64"
                            data-ai-hint="person portrait"
                          />
                        </TableCell>
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell><Badge variant="secondary">{s.role}</Badge></TableCell>
                        <TableCell>{s.contactNumber}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button aria-haspopup="true" size="icon" variant="ghost">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleOpenEditStaffDialog(s)}>Edit</DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive-foreground"
                                onClick={() => handleDeleteStaff(s.id)}
                              >
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredStaff.length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">
                    No staff members found.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
           <TabsContent value="admins">
            <Card>
              <CardHeader>
                 <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Administrators</CardTitle>
                        <CardDescription>
                            Manage users with administrative access.
                        </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button asChild variant="outline">
                            <Link href="/admin/communication">
                                <Megaphone className="mr-2" />
                                Broadcast to Admins
                            </Link>
                        </Button>
                        {isMasterAdmin && (
                          <Button onClick={handleOpenAddAdminDialog}>
                              <PlusCircle className="mr-2" />
                              Add Admin
                          </Button>
                        )}
                    </div>
                 </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="hidden w-[100px] sm:table-cell">
                        Image
                      </TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {admins.map((admin) => (
                      <TableRow key={admin.id}>
                        <TableCell className="hidden sm:table-cell">
                          <Image
                            alt="Admin avatar"
                            className="aspect-square rounded-md object-cover"
                            height="64"
                            src={admin.avatar}
                            width="64"
                            data-ai-hint="person portrait"
                          />
                        </TableCell>
                        <TableCell className="font-medium">{admin.name} {admin.email === MASTER_ADMIN_EMAIL && <Badge className="ml-2">Master</Badge>}</TableCell>
                        <TableCell>{admin.email}</TableCell>
                        <TableCell><Badge variant={admin.role === 'Administrator' || admin.role === 'Company Admin' ? 'default' : 'secondary'}>{admin.role}</Badge></TableCell>
                        <TableCell className="text-right">
                          {isMasterAdmin && admin.email !== MASTER_ADMIN_EMAIL ? (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  aria-haspopup="true"
                                  size="icon"
                                  variant="ghost"
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                  <span className="sr-only">Toggle menu</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem
                                  onClick={() => handleOpenEditAdminDialog(admin)}
                                >
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-destructive focus:text-destructive-foreground"
                                  onClick={() => handleDeleteAdmin(admin.id)}
                                >
                                  Remove Admin
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleResetPassword(admin.name)}
                                >
                                  Reset Password
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          ) : (
                            admin.email !== MASTER_ADMIN_EMAIL && <span className="text-xs text-muted-foreground italic">No actions available</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="roles">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Roles &amp; Permissions</CardTitle>
                        <CardDescription>Define roles and manage which sections of the application they can access. Changes are applied upon the user's next login.</CardDescription>
                    </div>
                    {isMasterAdmin && (
                        <Button onClick={() => setIsAddRoleDialogOpen(true)}>
                            <PlusCircle className="mr-2" />
                            Add New Role
                        </Button>
                    )}
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Role</TableHead>
                      <TableHead>Permissions</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roles.map(role => (
                      <TableRow key={role.name}>
                        <TableCell className="font-medium flex items-center gap-2">
                            {role.name === 'Administrator' || role.name === 'Company Admin' ? <ShieldCheck className="h-5 w-5 text-primary"/> : <UserCog className="h-5 w-5 text-primary"/>}
                            {role.name}
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-muted-foreground">{role.permissions.length} permissions granted</p>
                        </TableCell>
                        <TableCell className="text-right">
                           <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                aria-haspopup="true"
                                size="icon"
                                variant="ghost"
                                disabled={!isMasterAdmin}
                              >
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu for {role.name}</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleOpenRoleDialog(role)}>
                                <Edit className="mr-2" />
                                Manage Permissions
                              </DropdownMenuItem>
                               <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <DropdownMenuItem
                                    onSelect={(e) => e.preventDefault()}
                                    className="text-destructive focus:text-destructive-foreground"
                                    disabled={role.name === 'Administrator' || role.name === 'Company Admin'}
                                  >
                                    <Trash2 className="mr-2" />
                                    Delete Role
                                  </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete the "{role.name}" role. Any users with this role will lose their assigned permissions. This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteRole(role.name)}>Confirm Delete</AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </DropdownMenuContent>
                           </DropdownMenu>
                        </TableCell>                      
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <AddTeacherDialog
        isOpen={isTeacherFormOpen}
        onOpenChange={setIsTeacherFormOpen}
        onSubmit={handleTeacherFormSubmit}
        teacher={teacherToEdit}
      />
      <AddAdminDialog
        isOpen={isAdminFormOpen}
        onOpenChange={setIsAdminFormOpen}
        onSubmit={handleAdminFormSubmit}
        admin={adminToEdit}
      />
       <AddStaffDialog
        isOpen={isStaffFormOpen}
        onOpenChange={setIsStaffFormOpen}
        onSubmit={handleStaffFormSubmit}
        staff={staffToEdit}
        roles={roles}
      />
      {teacherToPromote && (
        <PromoteTeacherDialog
          isOpen={isPromoteDialogOpen}
          onOpenChange={setIsPromoteDialogOpen}
          onConfirm={handleConfirmPromotion}
          teacherName={teacherToPromote.name}
        />
      )}
      {roleToManage && (
        <ManageRoleDialog
          isOpen={isRoleDialogOpen}
          onOpenChange={setIsRoleDialogOpen}
          role={roleToManage}
          allPermissions={adminNavLinks}
          onSave={handleSaveRolePermissions}
        />
      )}
      <AddRoleDialog
        isOpen={isAddRoleDialogOpen}
        onOpenChange={setIsAddRoleDialogOpen}
        onSubmit={handleAddRoleSubmit}
        allPermissions={adminNavLinks}
      />
    </>
  );
}
