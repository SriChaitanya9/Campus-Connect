
'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { LucideIcon } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';

const addRoleSchema = z.object({
  name: z.string().min(3, 'Role name must be at least 3 characters long.'),
  permissions: z.array(z.string()).optional(),
});

export type AddRoleFormValues = z.infer<typeof addRoleSchema>;

interface AddRoleDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: AddRoleFormValues) => void;
  allPermissions: { href: string; label: string; icon: LucideIcon }[];
}

const rolePresets: Record<string, { name: string; permissions: string[] }> = {
  teacher: {
    name: 'Teacher',
    permissions: ['/admin/dashboard', '/admin/academics', '/admin/timetable', '/admin/events'],
  },
  accountant: {
    name: 'Accountant',
    permissions: ['/admin/dashboard', '/admin/fees', '/admin/reports', '/admin/billing'],
  },
  librarian: {
    name: 'Librarian',
    permissions: ['/admin/dashboard', '/admin/academics', '/admin/users'],
  },
  ao: {
    name: 'Administrative Officer',
    permissions: ['/admin/dashboard', '/admin/users', '/admin/communication', '/admin/reports', '/admin/events'],
  }
};

export function AddRoleDialog({
  isOpen,
  onOpenChange,
  onSubmit,
  allPermissions,
}: AddRoleDialogProps) {
  const form = useForm<AddRoleFormValues>({
    resolver: zodResolver(addRoleSchema),
    defaultValues: {
      name: '',
      permissions: [],
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({ name: '', permissions: [] });
    }
  }, [form, isOpen]);

  const handleSubmit = (data: AddRoleFormValues) => {
    onSubmit(data);
    onOpenChange(false);
  };
  
  const handlePresetSelect = (presetKey: string) => {
    const preset = rolePresets[presetKey];
    if (preset) {
      form.setValue('name', preset.name);
      form.setValue('permissions', preset.permissions);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Role</DialogTitle>
          <DialogDescription>
            Create a new user role and assign its initial permissions. You can start with a preset.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">

            <div>
              <Label className="text-sm font-medium">Presets</Label>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2">
                {Object.keys(rolePresets).map(key => (
                  <Button type="button" variant="outline" size="sm" key={key} onClick={() => handlePresetSelect(key)}>
                    {rolePresets[key].name}
                  </Button>
                ))}
              </div>
            </div>

            <Separator />
            
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Librarian" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="permissions"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Permissions</FormLabel>
                    <FormDescription>
                      Select the sections this role can access.
                    </FormDescription>
                  </div>
                  <ScrollArea className="h-60 rounded-md border">
                    <div className="p-4 space-y-2">
                      {allPermissions.map((permission) => (
                        <FormField
                          key={permission.href}
                          control={form.control}
                          name="permissions"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={permission.href}
                                className="flex flex-row items-start space-x-3 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(permission.href)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...(field.value || []), permission.href])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== permission.href
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal flex items-center gap-2">
                                  <permission.icon className="h-4 w-4" />
                                  {permission.label}
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                      ))}
                    </div>
                  </ScrollArea>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Create Role</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
