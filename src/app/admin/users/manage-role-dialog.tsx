
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Role } from '@/lib/types';
import type { LucideIcon } from 'lucide-react';

interface ManageRoleDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  role: Role;
  allPermissions: { href: string; label: string; icon: LucideIcon }[];
  onSave: (roleName: Role['name'], newPermissions: string[]) => void;
}

export function ManageRoleDialog({
  isOpen,
  onOpenChange,
  role,
  allPermissions,
  onSave,
}: ManageRoleDialogProps) {
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  useEffect(() => {
    if (role) {
      setSelectedPermissions(role.permissions);
    }
  }, [role]);

  const handlePermissionToggle = (permissionHref: string, checked: boolean) => {
    setSelectedPermissions(prev => 
      checked 
        ? [...prev, permissionHref] 
        : prev.filter(p => p !== permissionHref)
    );
  };

  const handleSave = () => {
    onSave(role.name, selectedPermissions);
  };
  
  const isMasterAdminRole = role.name === 'Administrator';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Manage Permissions for {role.name}</DialogTitle>
          <DialogDescription>
            {isMasterAdminRole 
              ? 'The Administrator role always has full permissions.'
              : 'Select the sections this role can access.'
            }
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="h-72">
            <div className="space-y-4 p-1">
            {allPermissions.map(permission => (
                <div key={permission.href} className="flex items-center space-x-3 rounded-md border p-4">
                <Checkbox
                    id={`perm-${permission.href}`}
                    checked={selectedPermissions.includes(permission.href)}
                    onCheckedChange={(checked) => handlePermissionToggle(permission.href, !!checked)}
                    disabled={isMasterAdminRole}
                />
                <Label htmlFor={`perm-${permission.href}`} className="flex items-center gap-2 font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    <permission.icon />
                    {permission.label}
                </Label>
                </div>
            ))}
            </div>
        </ScrollArea>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={isMasterAdminRole}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
