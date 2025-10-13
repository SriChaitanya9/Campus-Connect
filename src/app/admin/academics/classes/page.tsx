
'use client';

import { StudentManagement } from '../../users/student-management';

export default function ManageClassesPage() {
    // This page re-uses the student management component which contains class/section logic.
    // In a real application, this could be a more dedicated component for just managing classes and sections.
    return <StudentManagement />;
}
