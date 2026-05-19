'use client';

import { Providers } from '@/components/providers';
import Sidebar from '@/components/Sidebar';
import GroupModal from '@/components/modals/group-modal';
import CategoryModal from '@/components/modals/category-modal';
import TaskModal from '@/components/modals/task-modal';
import ConfirmModal from '@/components/modals/confirm-modal';
import { useTaskContext } from '@/context/task-context';
import { usePathname, useParams } from 'next/navigation';

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <Providers>
            <InnerLayout>{children}</InnerLayout>
        </Providers>
    );
}

function InnerLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const params = useParams();
    const groupId = params.groupId as string;

    const {
        isSidebarOpen,
        setSidebarOpen,
        isGroupModalOpen,
        setGroupModalOpen,
        isCategoryModalOpen,
        setCategoryModalOpen,
        isTaskModalOpen,
        setTaskModalOpen,
        editingTask,
        setEditingTask,
        editingCategory,
        setEditingCategory,
        confirmModalState,
        hideConfirmModal,
        addGroup,
        addCategory,
        updateCategory,
        addTask,
        updateTask,
        categories,
    } = useTaskContext();

    return (
        <div className='flex h-screen bg-gray-100 text-gray-900 font-sans'>
            {isSidebarOpen && (
                <div
                    className='fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden'
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden='true'
                ></div>
            )}
            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setSidebarOpen(false)}
                onAddGroup={() => setGroupModalOpen(true)}
                onAddCategory={() => {
                    setEditingCategory(null);
                    setCategoryModalOpen(true);
                }}
            />
            <main className='flex-1 flex flex-col overflow-hidden'>
                {children}
            </main>

            {isGroupModalOpen && (
                <GroupModal
                    isOpen={isGroupModalOpen}
                    onClose={() => setGroupModalOpen(false)}
                    onSave={name => {
                        addGroup(name);
                        setGroupModalOpen(false);
                    }}
                />
            )}

            {isCategoryModalOpen && (
                <CategoryModal
                    isOpen={isCategoryModalOpen}
                    onClose={() => {
                        setCategoryModalOpen(false);
                        setEditingCategory(null);
                    }}
                    onSave={(name, color) => {
                        if (editingCategory) {
                            updateCategory(editingCategory.id, { name, color });
                        } else {
                            addCategory(name, color);
                        }
                        setCategoryModalOpen(false);
                        setEditingCategory(null);
                    }}
                    category={editingCategory}
                />
            )}

            {isTaskModalOpen && (
                <TaskModal
                    isOpen={isTaskModalOpen}
                    onClose={() => {
                        setTaskModalOpen(false);
                        setEditingTask(null);
                    }}
                    onSave={taskData => {
                        if (editingTask) {
                            updateTask(editingTask.id, taskData);
                        } else if (groupId) {
                            addTask({ ...taskData, groupId });
                        }
                        setTaskModalOpen(false);
                        setEditingTask(null);
                    }}
                    categories={categories}
                    task={editingTask}
                />
            )}

            {confirmModalState.isOpen && (
                <ConfirmModal
                    isOpen={confirmModalState.isOpen}
                    onClose={hideConfirmModal}
                    onConfirm={confirmModalState.onConfirm}
                    message={confirmModalState.message}
                />
            )}
        </div>
    );
}
