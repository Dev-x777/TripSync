"use client";

import { useMemo, useState } from "react";
import { CSS } from "@dnd-kit/utilities";
import { DndContext, DragEndEvent, PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";

type PipelineCard = {
  id: string;
  title: string;
  city: string;
  image: string;
  daysInStage: number;
  href?: string;
};

function KanbanLane({
  column,
}: {
  column: { id: string; title: string; cards: PipelineCard[] };
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div className="space-y-4" ref={setNodeRef}>
      <div className="flex items-center justify-between">
        <h3 className="text-xl">{column.title}</h3>
        <span className="travel-pill">{column.cards.length}</span>
      </div>
      <SortableContext items={column.cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        <div className={`space-y-4 rounded-[28px] p-2 transition ${isOver ? "bg-tripsync-amber/10" : ""}`}>
          {column.cards.map((card) => (
            <KanbanCard card={card} key={card.id} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

function KanbanCard({ card }: { card: PipelineCard }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.id,
  });

  return (
    <Card
      className={`group cursor-grab overflow-hidden border border-tripsync-forest/10 hover:shadow-md transition-all active:cursor-grabbing ${isDragging ? "opacity-70 scale-95 shadow-xl ring-2 ring-tripsync-amber" : ""}`}
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      {...listeners}
      {...attributes}
    >
      <div className="relative h-36 w-full overflow-hidden">
        <img 
          alt={card.title} 
          className="pointer-events-none h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" 
          src={card.image || "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80"} 
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
      </div>
      <CardContent className="space-y-4 p-5 text-left">
        <div>
          <h4 className="text-lg font-semibold leading-tight text-tripsync-forest">{card.title}</h4>
          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">{card.city}</p>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{card.daysInStage} days in this stage</p>
          {card.href && (
            <button
              className="text-xs font-medium text-tripsync-forest hover:underline"
              onClick={(e) => {
                e.stopPropagation();
                window.open(card.href, '_blank');
              }}
            >
              Preview
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

import { updatePipelineStatusAction } from "@/app/actions";

export function KanbanBoard({
  columns,
}: {
  columns: { id: string; title: string; cards: PipelineCard[] }[];
}) {
  const [board, setBoard] = useState(columns);
  const sensors = useSensors(useSensor(PointerSensor));

  const cardLookup = useMemo(
    () =>
      Object.fromEntries(
        board.flatMap((column) => column.cards.map((card) => [card.id, { ...card, columnId: column.id }])),
      ),
    [board],
  );

  async function onDragEnd(event: DragEndEvent) {
    const activeId = String(event.active.id);
    const overColumnId = String(event.over?.id || "");
    const activeCard = cardLookup[activeId];

    if (!activeCard || !overColumnId || activeCard.columnId === overColumnId) {
      return;
    }

    if (!window.confirm(`Move "${activeCard.title}" to ${board.find((column) => column.id === overColumnId)?.title}?`)) {
      return;
    }

    // Optimistic UI update
    setBoard((current) => {
      const next = current.map((column) => ({
        ...column,
        cards: column.cards.filter((card) => card.id !== activeId),
      }));

      const target = next.find((column) => column.id === overColumnId);
      if (target) {
        target.cards.unshift({
          id: activeCard.id,
          title: activeCard.title,
          city: activeCard.city,
          image: activeCard.image,
          daysInStage: activeCard.daysInStage,
        });
      }

      return next;
    });

    try {
      const result = await updatePipelineStatusAction(activeId, overColumnId);
      if (result.error) {
        toast.error(`Failed to update status: ${result.error}`);
        // Revert board state if we wanted to be super robust, but for now just show error
      } else {
        toast.success(`Successfully moved "${activeCard.title}" to ${board.find((column) => column.id === overColumnId)?.title}`);
      }
    } catch (error) {
      toast.error("An error occurred while updating the pipeline status.");
    }
  }

  return (
    <DndContext onDragEnd={onDragEnd} sensors={sensors}>
      <div className="grid gap-6 md:grid-cols-3">
        {board.map((column) => (
          <KanbanLane column={column} key={column.id} />
        ))}
      </div>
    </DndContext>
  );
}
