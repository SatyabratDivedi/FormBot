import {useRef, useState} from "react";
import PropTypes from "prop-types";
import {useSearchParams} from "react-router-dom";
import {nanoid} from "@reduxjs/toolkit";
import {DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, pointerWithin, useDraggable, useDroppable, useSensor, useSensors} from "@dnd-kit/core";
import {SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy} from "@dnd-kit/sortable";
import {CSS} from "@dnd-kit/utilities";
import {FiArrowDown, FiArrowUp, FiCalendar, FiFileText, FiHash, FiImage, FiLink, FiMail, FiMenu, FiMessageSquare, FiPhone, FiStar, FiTrash2, FiVideo} from "react-icons/fi";
import {MdGif, MdOutlineShortText} from "react-icons/md";
import Skeleton, {SkeletonTheme} from "react-loading-skeleton";
import FormAssistant from "./FormAssistant";
import {editableForm, formBlock} from "./formTypes";
import style from "./botPage.module.css";

const palette = {
  Bubble: [
    {type: "Text", icon: FiMessageSquare},
    {type: "Image", icon: FiImage},
    {type: "Video", icon: FiVideo},
    {type: "GIF", icon: MdGif},
  ],
  Input: [
    {type: "Text", icon: MdOutlineShortText},
    {type: "Paragraph", icon: FiFileText},
    {type: "Number", icon: FiHash},
    {type: "Email", icon: FiMail},
    {type: "Phone", icon: FiPhone},
    {type: "Date", icon: FiCalendar},
    {type: "Rating", icon: FiStar},
    {type: "URL", icon: FiLink},
  ],
};

const blockLabel = ({category, type}) => `${type} ${category === "Input" ? "input" : "question"}`;
const dropZoneId = "form-canvas";

function PaletteItem({type, category, icon: Icon, onAdd, disabled}) {
  const {attributes, listeners, setNodeRef, isDragging} = useDraggable({
    id: `palette-${category}-${type}`,
    data: {category, type, palette: true},
    disabled,
  });

  return (
    <button
      type="button"
      ref={setNodeRef}
      {...attributes}
      onMouseDown={listeners?.onMouseDown}
      onTouchStart={listeners?.onTouchStart}
      aria-label={`Add ${blockLabel({category, type})}`}
      disabled={disabled}
      data-dragging={isDragging}
      onClick={() => onAdd({type, category})}
    >
      <Icon aria-hidden="true" />
      {type}
    </button>
  );
}

PaletteItem.propTypes = {
  type: PropTypes.string.isRequired,
  category: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  onAdd: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
};

function EditorBlock({id, block, index, count, insertionIndex, onEdit, onRemove, onMove, disabled}) {
  const {attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging} = useSortable({
    id, data: {category: block.category, type: block.type}, disabled,
  });
  const {category, type, value} = block;
  const isInput = category === "Input";
  const describedBlock = `${blockLabel(block)} ${index + 1}`;
  return (
    <li
      ref={setNodeRef}
      style={{transform: CSS.Transform.toString(transform), transition}}
      className={style.botBox}
      data-dragging={isDragging}
      data-insert-before={insertionIndex === index}
      data-insert-after={insertionIndex === count && index === count - 1}
    >
      <div className={style.blockHeader}>
        <button
          type="button"
          className={style.dragHandle}
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          disabled={disabled}
          aria-label={`Drag ${describedBlock}`}
        >
          <FiMenu aria-hidden="true" />
        </button>
        <span className={style.blockTitle}>{blockLabel(block)}</span>
      </div>
      {isInput ? (
        <input className={style.blockEditor} aria-label="Input label" disabled={disabled} value={value ?? ""} onChange={(event) => onEdit(id, event.target.value)} placeholder="Input label" />
      ) : type === "Text" ? (
        <textarea className={style.blockEditor} rows={2} aria-label="Question text" disabled={disabled} value={value ?? ""} onChange={(event) => onEdit(id, event.target.value)} placeholder="Write a question" />
      ) : (
        <input className={style.blockEditor} aria-label={`${type} link`} disabled={disabled} value={value ?? ""} onChange={(event) => onEdit(id, event.target.value)} placeholder="https://" />
      )}
      <div className={style.blockActions}>
        <button type="button" disabled={disabled || index === 0} aria-label={`Move ${describedBlock} up`} title="Move up" onClick={() => onMove(id, -1)}><FiArrowUp aria-hidden="true" /></button>
        <button type="button" disabled={disabled || index === count - 1} aria-label={`Move ${describedBlock} down`} title="Move down" onClick={() => onMove(id, 1)}><FiArrowDown aria-hidden="true" /></button>
        <button type="button" disabled={disabled} aria-label={`Delete ${describedBlock}`} title="Delete block" onClick={() => onRemove(id)}><FiTrash2 aria-hidden="true" /></button>
      </div>
    </li>
  );
}

EditorBlock.propTypes = {
  id: PropTypes.string.isRequired,
  block: formBlock.isRequired,
  index: PropTypes.number.isRequired,
  count: PropTypes.number.isRequired,
  insertionIndex: PropTypes.number,
  onEdit: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onMove: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
};

function FormCanvas({children, count, loading, onOpenAssistant, headingRef}) {
  const {isOver, setNodeRef} = useDroppable({id: dropZoneId, disabled: loading});

  return (
    <section aria-labelledby="canvas-heading" ref={setNodeRef} className={style.canvas} data-empty-drop={isOver && count === 0}>
      <div className={style.canvasHeading}>
        <h2 id="canvas-heading" tabIndex={-1} ref={headingRef}>Form flow</h2>
        {!loading && count > 0 && <span>{count} {count === 1 ? "block" : "blocks"}</span>}
      </div>
      {loading ? (
        <SkeletonTheme baseColor="#23272d" highlightColor="#30363e">
          <Skeleton count={3} height={60} borderRadius={8} />
        </SkeletonTheme>
      ) : count ? (
        <ol className={style.blockList}>{children}</ol>
      ) : (
        <div className={style.emptyCanvas}>
          <strong>Add your first block</strong>
          <p>Choose a question or input to begin.</p>
          <button type="button" onClick={onOpenAssistant}>Draft with Form Bot AI</button>
        </div>
      )}
    </section>
  );
}

FormCanvas.propTypes = {
  children: PropTypes.node.isRequired,
  count: PropTypes.number.isRequired,
  loading: PropTypes.bool.isRequired,
  onOpenAssistant: PropTypes.func.isRequired,
  headingRef: PropTypes.shape({current: PropTypes.object}).isRequired,
};

function detectDrop(args) {
  const {active, droppableContainers, droppableRects, pointerCoordinates} = args;
  const rows = droppableContainers.filter(({data}) => data.current?.sortable);
  if (!pointerCoordinates) return closestCenter({...args, droppableContainers: rows});
  const collisions = pointerWithin(args);
  if (active.data.current?.palette) {
    const canvas = collisions.find(({id}) => id === dropZoneId);
    if (!canvas) return [];
    // The midpoint of each row separates the slots before and after it, including gaps between rows.
    let insertionIndex = 0;
    for (const row of rows) {
      const rect = droppableRects.get(row.id);
      if (rect && pointerCoordinates.y >= rect.top + rect.height / 2) {
        insertionIndex = Math.max(insertionIndex, row.data.current.sortable.index + 1);
      }
    }
    return [{...canvas, data: {...canvas.data, insertionIndex}}];
  }
  const block = collisions.find(({id}) => id !== dropZoneId);
  return block ? [block] : collisions;
}

export default function BotPage({form, onChange, loading, saving}) {
  const [searchParams] = useSearchParams();
  const [panel, setPanel] = useState(searchParams.has("assistant") ? "ai" : "blocks");
  const [dragged, setDragged] = useState(null);
  const [insertionIndex, setInsertionIndex] = useState(null);
  const canvasHeading = useRef(null);
  const blockKeys = useRef(new WeakMap());
  const {botArr} = form;
  const disabled = loading || saving;

  const sensors = useSensors(
    useSensor(MouseSensor, {activationConstraint: {distance: 6}}),
    useSensor(TouchSensor, {activationConstraint: {delay: 150, tolerance: 6}}),
    useSensor(KeyboardSensor, {coordinateGetter: sortableKeyboardCoordinates}),
  );

  function getBlockId(block) {
    if (block._id || block.clientId) return block._id || block.clientId;
    if (!blockKeys.current.has(block)) blockKeys.current.set(block, nanoid());
    return blockKeys.current.get(block);
  }

  function addBlock({category, type}, index) {
    onChange(({botArr}) => {
      const blocks = [...botArr];
      blocks.splice(index ?? blocks.length, 0, {category, type, value: "", clientId: nanoid()});
      return {botArr: blocks};
    });
  }

  function previewInsertion({active, collisions}) {
    if (active.data.current?.palette) setInsertionIndex(collisions?.[0]?.data?.insertionIndex ?? null);
  }

  function clearDrag() {
    setDragged(null);
    setInsertionIndex(null);
  }

  function onDragEnd({active, collisions, over}) {
    clearDrag();
    if (disabled) return;
    if (active.data.current?.palette) {
      const index = collisions?.[0]?.data?.insertionIndex;
      if (Number.isInteger(index)) addBlock(active.data.current, index);
      return;
    }
    if (!over || active.id === over.id) return;
    const target = botArr.findIndex((block) => getBlockId(block) === over.id);
    const source = botArr.findIndex((block) => getBlockId(block) === active.id);
    if (source !== -1) onChange({botArr: arrayMove(botArr, source, target === -1 ? botArr.length - 1 : target)});
  }

  function applyProposal(proposal) {
    const currentIds = new Set(botArr.map(getBlockId));
    const next = proposal.form.botArr.map(({sourceIndex, ...block}) => {
      const source = proposal.source[sourceIndex];
      if (!source || !currentIds.has(getBlockId(source))) return {...block, clientId: nanoid()};
      return source._id ? {...block, _id: source._id} : {...block, clientId: getBlockId(source)};
    });
    onChange({botName: proposal.form.botName, botArr: next});
  }

  function viewForm() {
    canvasHeading.current?.focus({preventScroll: true});
    canvasHeading.current?.scrollIntoView({block: "start"});
  }

  function openAssistant() {
    setPanel("ai");
    document.getElementById("assistant-panel")?.scrollIntoView({block: "nearest"});
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detectDrop}
      onDragStart={({active}) => setDragged(active.data.current)}
      onDragMove={previewInsertion}
      onDragOver={previewInsertion}
      onDragEnd={onDragEnd}
      onDragCancel={clearDrag}
      accessibility={{
        announcements: {
          onDragStart: ({active}) => `Picked up ${blockLabel(active.data.current)}.`,
          onDragOver: ({over}) => {
            const index = over?.data.current?.sortable?.index;
            if (typeof index === "number") return `Over block ${index + 1}.`;
            return over ? "Over the form." : "Outside the form.";
          },
          onDragEnd: ({active, over}) => over ? `Placed ${blockLabel(active.data.current)}.` : "No changes to the form.",
        },
      }}
    >
      <main className={style.mainContainer}>
        <aside id="assistant-panel" className={style.sidebar} aria-label="Builder tools">
          <div className={style.panelSwitch} role="group" aria-label="Builder panels">
            <button type="button" aria-pressed={panel === "blocks"} onClick={() => setPanel("blocks")}>Blocks</button>
            <button type="button" aria-pressed={panel === "ai"} onClick={() => setPanel("ai")}>Form Bot AI</button>
          </div>
          <div hidden={panel !== "blocks"} className={style.palette}>
            {Object.entries(palette).map(([category, items]) => (
              <section key={category}>
                <h2>{category === "Input" ? "Inputs" : "Questions"}</h2>
                <div className={style.paletteGrid}>
                  {items.map((item) => <PaletteItem key={item.type} {...item} category={category} onAdd={addBlock} disabled={disabled} />)}
                </div>
              </section>
            ))}
          </div>
          <div hidden={panel !== "ai"}>
            <FormAssistant form={form} onApply={applyProposal} active={panel === "ai"} disabled={disabled} onViewForm={viewForm} />
          </div>
        </aside>
        <FormCanvas count={botArr.length} loading={loading} headingRef={canvasHeading} onOpenAssistant={openAssistant}>
          <SortableContext items={botArr.map(getBlockId)} strategy={verticalListSortingStrategy}>
            {botArr.map((block, index) => {
              const id = getBlockId(block);
              return (
                <EditorBlock
                  key={id}
                  id={id}
                  block={block}
                  index={index}
                  count={botArr.length}
                  insertionIndex={insertionIndex}
                  disabled={disabled}
                  onEdit={(id, value) => onChange(({botArr}) => ({
                    botArr: botArr.map((item) => {
                      if (getBlockId(item) !== id) return item;
                      return item._id ? {...item, value} : {...item, clientId: id, value};
                    }),
                  }))}
                  onRemove={(id) => onChange(({botArr}) => ({botArr: botArr.filter((item) => getBlockId(item) !== id)}))}
                  onMove={(id, direction) => onChange(({botArr}) => {
                    const from = botArr.findIndex((item) => getBlockId(item) === id);
                    return {botArr: arrayMove(botArr, from, from + direction)};
                  })}
                />
              );
            })}
          </SortableContext>
        </FormCanvas>
      </main>
      <DragOverlay dropAnimation={null}>
        {dragged && <div className={style.dragPreview}><FiMenu aria-hidden="true" />{blockLabel(dragged)}</div>}
      </DragOverlay>
    </DndContext>
  );
}

BotPage.propTypes = {
  form: editableForm.isRequired,
  onChange: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
  saving: PropTypes.bool.isRequired,
};
