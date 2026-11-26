import {useRef, useState} from "react";
import PropTypes from "prop-types";
import {useSearchParams} from "react-router-dom";
import {nanoid} from "@reduxjs/toolkit";
import {DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, pointerWithin, useDraggable, useDroppable, useSensor, useSensors} from "@dnd-kit/core";
import {SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy} from "@dnd-kit/sortable";
import {CSS} from "@dnd-kit/utilities";
import {FiArrowDown, FiArrowUp, FiCalendar, FiFileText, FiHash, FiImage, FiLink, FiMail, FiMessageSquare, FiPhone, FiPlus, FiStar, FiTrash2, FiVideo} from "react-icons/fi";
import {HiOutlineBars3, HiSparkles} from "react-icons/hi2";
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

function EditorBlock({id, block, index, count, onEdit, onRemove, onMove, disabled}) {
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
          <HiOutlineBars3 aria-hidden="true" />
        </button>
        <span className={isInput ? style.inputTitle : style.questionTitle}>{blockLabel(block)}</span>
        <div className={style.blockActions}>
          <button type="button" disabled={disabled || index === 0} aria-label={`Move ${describedBlock} up`} onClick={() => onMove(id, -1)}><FiArrowUp /></button>
          <button type="button" disabled={disabled || index === count - 1} aria-label={`Move ${describedBlock} down`} onClick={() => onMove(id, 1)}><FiArrowDown /></button>
          <button type="button" disabled={disabled} aria-label={`Delete ${describedBlock}`} onClick={() => onRemove(id)}><FiTrash2 /></button>
        </div>
      </div>
      {isInput ? (
        <label className={style.blockEditor}>
          <span>Input label</span>
          <input disabled={disabled} value={value ?? ""} onChange={(event) => onEdit(id, event.target.value)} placeholder={`Enter your ${type.toLowerCase()}`} />
        </label>
      ) : (
        <label className={style.blockEditor}>
          <span>{type === "Text" ? "Question text" : `${type} link`}</span>
          <textarea rows={2} disabled={disabled} value={value ?? ""} onChange={(event) => onEdit(id, event.target.value)} placeholder={type === "Text" ? "Write your question" : "https://"} />
        </label>
      )}
    </li>
  );
}

EditorBlock.propTypes = {
  id: PropTypes.string.isRequired,
  block: formBlock.isRequired,
  index: PropTypes.number.isRequired,
  count: PropTypes.number.isRequired,
  onEdit: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onMove: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
};

function FormCanvas({children, count, loading, onOpenAssistant, headingRef}) {
  const {isOver, setNodeRef} = useDroppable({id: dropZoneId, disabled: loading});

  return (
    <section aria-labelledby="canvas-heading" ref={setNodeRef} className={style.canvas} data-drop-over={isOver}>
      <div className={style.canvasHeading}>
        <div>
          <h2 id="canvas-heading" tabIndex={-1} ref={headingRef}>Form flow</h2>
          <p>Questions and inputs appear in this order.</p>
        </div>
        <span>{count} {count === 1 ? "block" : "blocks"}</span>
      </div>
      {loading ? (
        <SkeletonTheme baseColor="#26262e" highlightColor="#393941">
          <Skeleton count={3} height={92} borderRadius={12} />
        </SkeletonTheme>
      ) : count ? (
        <ol className={style.blockList}>{children}</ol>
      ) : (
        <div className={style.emptyCanvas}>
          <FiPlus aria-hidden="true" />
          <strong>Add your first block</strong>
          <p>Tap a block to add it, or drag it here.</p>
          <button type="button" onClick={onOpenAssistant}><HiSparkles aria-hidden="true" /> Draft with Form Bot AI</button>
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
  const blocks = args.droppableContainers.filter(({id}) => id !== dropZoneId);
  if (!args.pointerCoordinates) return closestCenter({...args, droppableContainers: blocks});
  const collisions = pointerWithin(args);
  const block = collisions.find(({id}) => id !== dropZoneId);
  return block ? [block] : collisions;
}

export default function BotPage({form, onChange, loading, saving}) {
  const [searchParams] = useSearchParams();
  const [panel, setPanel] = useState(searchParams.has("assistant") ? "ai" : "blocks");
  const [dragged, setDragged] = useState(null);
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

  function onDragEnd({active, over}) {
    setDragged(null);
    if (disabled || !over || active.id === over.id) return;
    const target = botArr.findIndex((block) => getBlockId(block) === over.id);
    if (active.data.current.palette) {
      const rect = active.rect.current.translated;
      const below = rect && rect.top + rect.height / 2 > over.rect.top + over.rect.height / 2;
      addBlock(active.data.current, target === -1 ? botArr.length : target + Number(Boolean(below)));
      return;
    }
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
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragged(null)}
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
            <button type="button" aria-pressed={panel === "ai"} onClick={() => setPanel("ai")}><HiSparkles aria-hidden="true" /> Form Bot AI</button>
          </div>
          <div hidden={panel !== "blocks"} className={style.palette}>
            {Object.entries(palette).map(([category, items]) => (
              <section key={category}>
                <h2>{category === "Input" ? "Inputs" : "Questions"}</h2>
                <div className={style.paletteGrid} data-category={category}>
                  {items.map((item) => <PaletteItem key={item.type} {...item} category={category} onAdd={addBlock} disabled={disabled} />)}
                </div>
              </section>
            ))}
          </div>
          <div hidden={panel !== "ai"}>
            <FormAssistant form={form} onApply={applyProposal} disabled={disabled} onViewForm={viewForm} />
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
        {dragged && <div className={style.dragPreview}><HiOutlineBars3 aria-hidden="true" />{blockLabel(dragged)}</div>}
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
