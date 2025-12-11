import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Contact } from '@/hooks/useContacts'; // Assuming Contact type is exported or similar
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Polyfill for strict mode with react-beautiful-dnd
import { StrictModeDroppable } from '@/components/admin/StrictModeDroppable';

// Fallback Contact Interface if not exported
interface Lead extends Contact {
    status?: string;
}

const COLUMNS = {
    new: { id: 'new', title: 'Novos Leads', color: 'bg-blue-100 border-blue-200' },
    in_progress: { id: 'in_progress', title: 'Em Atendimento', color: 'bg-yellow-100 border-yellow-200' },
    done: { id: 'done', title: 'Finalizados', color: 'bg-green-100 border-green-200' },
};

export function LeadsKanban({ contacts }: { contacts: Contact[] }) {
    const [boardState, setBoardState] = useState<{ [key: string]: Lead[] }>({
        new: [],
        in_progress: [],
        done: [],
    });

    // Load state from localStorage or init with contacts
    useEffect(() => {
        const savedState = localStorage.getItem('larconectado-kanban-state');
        if (savedState) {
            const parsed = JSON.parse(savedState);

            // Merge new contacts into "new" column if they aren't already in any column
            const existingIds = new Set([
                ...parsed.new.map((c: Lead) => c.id),
                ...parsed.in_progress.map((c: Lead) => c.id),
                ...parsed.done.map((c: Lead) => c.id),
            ]);

            const newLeads = contacts.filter(c => !existingIds.has(c.id));

            setBoardState({
                ...parsed,
                new: [...parsed.new, ...newLeads], // Add new ones to 'new'
            });
        } else {
            // First load, all to new
            setBoardState({
                new: contacts,
                in_progress: [],
                done: [],
            });
        }
    }, [contacts]);

    // Save to localStorage whenever state changes
    useEffect(() => {
        localStorage.setItem('larconectado-kanban-state', JSON.stringify(boardState));
    }, [boardState]);

    const onDragEnd = (result: DropResult) => {
        const { source, destination } = result;

        if (!destination) return;

        if (
            source.droppableId === destination.droppableId &&
            source.index === destination.index
        ) {
            return;
        }

        const sourceColId = source.droppableId;
        const destColId = destination.droppableId;

        const sourceList = Array.from(boardState[sourceColId]);
        const destList = Array.from(boardState[destColId]);

        const [removed] = sourceList.splice(source.index, 1);

        if (sourceColId === destColId) {
            sourceList.splice(destination.index, 0, removed);
            setBoardState({
                ...boardState,
                [sourceColId]: sourceList,
            });
        } else {
            destList.splice(destination.index, 0, removed);
            setBoardState({
                ...boardState,
                [sourceColId]: sourceList,
                [destColId]: destList,
            });
        }
    };

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full min-h-[500px]">
                {Object.values(COLUMNS).map((column) => (
                    <div key={column.id} className={`flex flex-col h-full rounded-xl border ${column.color} bg-opacity-50`}>
                        <div className="p-4 border-b border-border/10 bg-white/50 rounded-t-xl">
                            <h3 className="font-semibold text-lg flex items-center justify-between">
                                {column.title}
                                <Badge variant="secondary">{boardState[column.id]?.length || 0}</Badge>
                            </h3>
                        </div>

                        <StrictModeDroppable droppableId={column.id}>
                            {(provided) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className="flex-1 p-4 space-y-3 overflow-y-auto"
                                >
                                    {boardState[column.id]?.map((contact, index) => (
                                        <Draggable key={contact.id} draggableId={contact.id} index={index}>
                                            {(provided) => (
                                                <Card
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    className="bg-white hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing"
                                                >
                                                    <CardHeader className="p-4 pb-2">
                                                        <CardTitle className="text-base font-medium text-foreground">
                                                            {contact.name}
                                                        </CardTitle>
                                                        <div className="text-xs text-muted-foreground flex justify-between">
                                                            <span>{format(new Date(contact.created_at), 'dd/MM/yyyy HH:mm')}</span>
                                                        </div>
                                                    </CardHeader>
                                                    <CardContent className="p-4 pt-2 space-y-2">
                                                        <div className="text-sm">
                                                            <span className="font-semibold text-xs uppercase text-muted-foreground">Email:</span>
                                                            <div className="truncate">{contact.email}</div>
                                                        </div>
                                                        <div className="text-sm">
                                                            <span className="font-semibold text-xs uppercase text-muted-foreground">Tel:</span>
                                                            <div>{contact.phone}</div>
                                                        </div>
                                                        {contact.message && (
                                                            <div className="bg-muted p-2 rounded text-xs text-muted-foreground line-clamp-3">
                                                                {contact.message}
                                                            </div>
                                                        )}
                                                    </CardContent>
                                                </Card>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </StrictModeDroppable>
                    </div>
                ))}
            </div>
        </DragDropContext>
    );
}
