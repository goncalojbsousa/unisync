<script lang="ts">
import type { PreviewWeek } from "$lib/auth/constants";
import Button from "$lib/components/ui/Button.svelte";
import SelectInput from "$lib/components/ui/SelectInput.svelte";
import SplitModal from "$lib/components/ui/SplitModal.svelte";
import {
  ASSESSMENT_TYPES,
  type AssessmentSourceKind,
  type AssessmentType,
  type DashboardAssessment,
  formatAssessmentDateParts,
  getLoadLevel,
  getLoadLevelLabel,
  getSemesterWeekFromDate,
} from "$lib/dashboard/data";
import { getUnitsByCourse, type SelectedUnit } from "$lib/onboarding/catalog";

interface Props {
  open: boolean;
  courseId: string;
  units: SelectedUnit[];
  personalWeeks: PreviewWeek[];
  onClose: () => void;
  onAdd: (assessment: DashboardAssessment) => void;
}

let { open, courseId, units, personalWeeks, onClose, onAdd }: Props = $props();

const availableUnits = $derived(
  units.length > 0
    ? units
    : getUnitsByCourse(courseId).map((u) => ({
        unitId: u.id,
        acronym: u.acronym,
        name: u.name,
        curricularYear: u.curricularYear,
        className: u.classes[0] ?? "Turma A",
        isRetake: false,
      }))
);

const hasMultipleYears = $derived(
  new Set(availableUnits.map((unit) => unit.curricularYear)).size > 1
);

const unitOptions = $derived(
  availableUnits.map((unit) => ({
    value: unit.unitId,
    label: `${unit.name} (${unit.acronym})`,
    group: hasMultipleYears ? `${unit.curricularYear}.º ano` : undefined,
  }))
);

const classScopeChoices = [
  { value: "Todas as turmas", short: "Todas" },
  { value: "Turma A", short: "A" },
  { value: "Turma B", short: "B" },
  { value: "Turma C", short: "C" },
] as const;

const typeOptions = ASSESSMENT_TYPES.map((type) => ({ value: type, label: type }));

let unitId = $state("");
let classScope = $state("Todas as turmas");
let type = $state<AssessmentType>("Entrega de projeto");
let date = $state("2025-11-28");
let time = $state("23:59");
let weight = $state("30");
let sourceKind = $state<AssessmentSourceKind>("moodle");
let sourceValue = $state("");
let photoFileName = $state("");
let errorMessage = $state<string | null>(null);

$effect(() => {
  if (open && (!unitId || !availableUnits.some((u) => u.unitId === unitId))) {
    unitId = availableUnits[0]?.unitId ?? "";
  }
});

const selectedUnit = $derived(
  availableUnits.find((item) => item.unitId === unitId) ?? availableUnits[0] ?? null
);
const datePreview = $derived(formatAssessmentDateParts(date || "2025-11-28"));
const selectedWeek = $derived(getSemesterWeekFromDate(date));
const currentWeekCount = $derived(
  personalWeeks.find((item) => item.week === selectedWeek)?.count ?? 0
);
const nextWeekCount = $derived(currentWeekCount + 1);
const nextWeekLevel = $derived(getLoadLevel(nextWeekCount));
const nextWeekLabel = $derived(getLoadLevelLabel(nextWeekLevel));

const previewMeta = $derived(
  [
    datePreview.weekday,
    time.trim() || null,
    classScope,
    weight ? `${weight}%` : null,
    `Semana ${selectedWeek}`,
  ]
    .filter(Boolean)
    .join(" · ")
);

function resetForm() {
  classScope = "Todas as turmas";
  type = "Entrega de projeto";
  date = "2025-11-28";
  time = "23:59";
  weight = "30";
  sourceKind = "moodle";
  sourceValue = "";
  photoFileName = "";
  errorMessage = null;
}

function handleClose() {
  errorMessage = null;
  onClose();
}

function handlePhotoChange(event: Event) {
  const input = event.currentTarget as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) {
    photoFileName = "";
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    errorMessage = "A imagem deve ter no máximo 10 MB.";
    photoFileName = "";
    input.value = "";
    return;
  }
  errorMessage = null;
  photoFileName = file.name;
}

function handleSubmit(event: SubmitEvent) {
  event.preventDefault();
  errorMessage = null;

  if (!selectedUnit) {
    errorMessage = "Seleciona uma unidade curricular.";
    return;
  }

  if (!date) {
    errorMessage = "Indica a data da avaliação.";
    return;
  }

  const parsedWeight = Number(weight);
  if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || parsedWeight > 100) {
    errorMessage = "Indica um peso válido entre 1% e 100%.";
    return;
  }

  const finalSource = sourceKind === "photo" ? photoFileName : sourceValue.trim();
  if (!finalSource) {
    if (sourceKind === "moodle") {
      errorMessage = "Indica o link do Moodle ou escolhe outra fonte de informação.";
    } else if (sourceKind === "photo") {
      errorMessage = "Seleciona uma foto do slide (JPG ou PNG) ou escolhe outra fonte.";
    } else {
      errorMessage = "Indica em que aula foi anunciada a avaliação.";
    }
    return;
  }

  const { day, month, weekday } = formatAssessmentDateParts(date);
  const week = getSemesterWeekFromDate(date);
  const metaParts = [
    weekday,
    time.trim() || null,
    classScope,
    `${parsedWeight}%`,
    selectedUnit.isRetake ? "Em atraso" : `Semana ${week}`,
  ].filter(Boolean);

  onAdd({
    id: `${selectedUnit.unitId}-${Date.now()}`,
    date,
    time: time.trim() || undefined,
    day,
    month,
    unitId: selectedUnit.unitId,
    unitAcronym: selectedUnit.acronym,
    unitName: selectedUnit.name,
    title: `${selectedUnit.acronym} · ${type}`,
    type,
    classScope,
    weight: parsedWeight,
    sourceKind,
    sourceValue: finalSource,
    meta: metaParts.join(" · "),
    week,
    status: "pending",
    statusLabel: "Por confirmar",
  });

  resetForm();
  onClose();
}
</script>

<SplitModal
  {open}
  titleId="add-assessment-title"
  title="Adicionar avaliação"
  subtitle="Partilha uma data com os teus colegas e indica a fonte para facilitar a confirmação."
  previewLabel="Pré-visualização da avaliação"
  onClose={handleClose}
  onSubmit={handleSubmit}
>
  {#snippet icon()}
    <svg viewBox="0 0 20 20" fill="none">
      <rect
        x="3"
        y="4.5"
        width="14"
        height="12.5"
        rx="2.5"
        stroke="currentColor"
        stroke-width="1.6"
      />
      <path d="M3 8.5H17" stroke="currentColor" stroke-width="1.6" />
      <path
        d="M7 2.5V5.5M13 2.5V5.5"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
      <path
        d="M10 10.8V14.8M8 12.8H12"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </svg>
  {/snippet}

  {#snippet details()}
    <span class="pane-kicker">DETALHES DA AVALIAÇÃO</span>

          <SelectInput
            id="assessment-unit"
            label="Unidade curricular"
            required
            searchable={unitOptions.length > 6}
            searchPlaceholder="Pesquisar disciplina ou sigla..."
            options={unitOptions}
            bind:value={unitId}
          />

          <div class="two-cols">
            <SelectInput
              id="assessment-type"
              label="Tipo de avaliação"
              required
              options={typeOptions}
              bind:value={type}
            />

            <div class="native-field">
              <span class="field-label">
                Turma <span aria-hidden="true">*</span>
              </span>
              <div class="class-segmented" role="group" aria-label="Turma abrangida">
                {#each classScopeChoices as option (option.value)}
                  <button
                    type="button"
                    class="class-seg-btn"
                    class:active={classScope === option.value}
                    onclick={() => {
                      classScope = option.value;
                    }}
                  >
                    {option.short}
                  </button>
                {/each}
              </div>
            </div>
          </div>

          <div class="three-cols">
            <div class="native-field">
              <label class="field-label" for="assessment-date">
                Data <span aria-hidden="true">*</span>
              </label>
              <input
                id="assessment-date"
                type="date"
                class="native-input"
                min="2025-09-15"
                max="2025-12-28"
                required
                bind:value={date}
              />
            </div>

            <div class="native-field">
              <label class="field-label" for="assessment-time">Hora (opcional)</label>
              <input id="assessment-time" type="time" class="native-input" bind:value={time} />
            </div>

            <div class="native-field">
              <label class="field-label" for="assessment-weight">
                Peso <span aria-hidden="true">*</span>
              </label>
              <div class="suffix-input-wrap">
                <input
                  id="assessment-weight"
                  type="number"
                  class="native-input weight-input"
                  min="1"
                  max="100"
                  required
                  bind:value={weight}
                />
                <span class="input-suffix" aria-hidden="true">%</span>
              </div>
            </div>
          </div>

          <div class="field-group">
            <span class="field-label">
              Fonte da informação <span aria-hidden="true">*</span>
            </span>

            <div class="source-row">
              <div class="source-segmented" role="tablist" aria-label="Fonte da informação">
                <button
                  type="button"
                  role="tab"
                  aria-selected={sourceKind === "moodle"}
                  class="source-tab"
                  class:active={sourceKind === "moodle"}
                  onclick={() => {
                    sourceKind = "moodle";
                    errorMessage = null;
                  }}
                >
                  Link Moodle
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sourceKind === "photo"}
                  class="source-tab"
                  class:active={sourceKind === "photo"}
                  onclick={() => {
                    sourceKind = "photo";
                    errorMessage = null;
                  }}
                >
                  Foto do slide
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sourceKind === "class"}
                  class="source-tab"
                  class:active={sourceKind === "class"}
                  onclick={() => {
                    sourceKind = "class";
                    errorMessage = null;
                  }}
                >
                  Dito na aula
                </button>
              </div>

              {#if sourceKind === "moodle"}
                <input
                  id="assessment-source-moodle"
                  type="url"
                  class="native-input"
                  aria-label="Link Moodle"
                  placeholder="https://elearning.ipvc.pt/mod/assign/..."
                  bind:value={sourceValue}
                />
              {:else if sourceKind === "photo"}
                <label class="file-picker" for="assessment-source-photo">
                  <input
                    id="assessment-source-photo"
                    type="file"
                    accept="image/jpeg,image/png"
                    class="file-input"
                    onchange={handlePhotoChange}
                  />
                  <span>{photoFileName || "Escolher imagem JPG ou PNG (até 10 MB)"}</span>
                </label>
              {:else}
                <input
                  id="assessment-source-class"
                  type="text"
                  class="native-input"
                  aria-label="Aula onde foi anunciada"
                  placeholder="Ex.: Aula teórica de terça-feira"
                  bind:value={sourceValue}
                />
              {/if}
            </div>
          </div>
  {/snippet}

  {#snippet preview()}
    <span class="pane-kicker">PRÉ-VISUALIZAÇÃO NO CALENDÁRIO</span>

          <div class="live-card">
            <div class="live-card-top">
              <div class="live-date-box">
                <span class="live-day">{datePreview.day}</span>
                <span class="live-month">{datePreview.month}</span>
              </div>

              <div class="live-info">
                <strong class="live-title">
                  {selectedUnit ? `${selectedUnit.acronym} · ${type}` : type}
                </strong>
                <span class="live-meta">{previewMeta}</span>
              </div>
            </div>

            <div class="live-card-status">
              <span class="pending-pill">Por confirmar</span>
              <span class="status-text">Os colegas poderão confirmar a data.</span>
            </div>
          </div>

          <div class="impact-card load-{nextWeekLevel}">
            <div class="impact-head">
              <strong>Semana {selectedWeek} · {nextWeekLabel}</strong>
              <span class="impact-delta">{currentWeekCount} → {nextWeekCount}</span>
            </div>
            <p class="impact-desc">
              A tua carga pessoal passa para {nextWeekCount}
              {nextWeekCount === 1 ? "avaliação" : "avaliações"} nesta semana.
            </p>
          </div>

          {#if errorMessage}
            <p class="form-error" role="alert">{errorMessage}</p>
          {/if}

          <div class="modal-actions">
            <Button variant="ghost" onclick={handleClose}>Cancelar</Button>
            <Button type="submit">
              <span aria-hidden="true">+</span>
              <span>Adicionar avaliação</span>
            </Button>
          </div>
  {/snippet}
</SplitModal>

<style>
  .pane-kicker {
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--color-text-muted);
  }

  .field-group {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .source-row {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .two-cols,
  .three-cols {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .native-field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }

  .field-label {
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text);
  }

  .native-input {
    width: 100%;
    height: var(--control-height);
    padding: 0 var(--space-3);
    border-radius: var(--radius-md);
    border: 1px solid var(--color-border);
    background-color: var(--color-surface);
    color: var(--color-text);
    font-size: 0.8125rem;
    transition: border-color var(--transition-fast);
  }

  .native-input::placeholder {
    color: var(--color-text-muted);
  }

  .native-input:focus {
    outline: none;
    border-color: var(--color-border-focus);
  }

  .suffix-input-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .weight-input {
    padding-right: 2rem;
    -moz-appearance: textfield;
    appearance: textfield;
  }

  .weight-input::-webkit-outer-spin-button,
  .weight-input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  .input-suffix {
    position: absolute;
    right: var(--space-3);
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text-muted);
    pointer-events: none;
  }

  .class-segmented {
    height: var(--control-height);
    display: grid;
    grid-template-columns: 1.55fr repeat(3, 1fr);
    padding: 0.2rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-muted);
    gap: 0.2rem;
  }

  .class-seg-btn {
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 700;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .class-seg-btn:hover {
    color: var(--color-text);
  }

  .class-seg-btn.active {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
  }

  .source-segmented {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    padding: 0.2rem;
    border-radius: var(--radius-md);
    background-color: var(--color-surface-muted);
    gap: 0.2rem;
  }

  .source-tab {
    border: none;
    background: transparent;
    padding: 0.35rem 0.35rem;
    border-radius: var(--radius-sm);
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-secondary);
    white-space: nowrap;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }

  .source-tab.active {
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    font-weight: 700;
  }

  .file-picker {
    min-height: var(--control-height);
    padding: 0 var(--space-3);
    border-radius: var(--radius-md);
    border: 1px dashed var(--color-border-strong);
    background-color: var(--color-bg-subtle);
    color: var(--color-text-secondary);
    font-size: var(--text-xs);
    font-weight: 600;
    display: flex;
    align-items: center;
    cursor: pointer;
  }

  .file-picker:hover {
    border-color: var(--color-border-focus);
    color: var(--color-text);
  }

  .file-input {
    display: none;
  }

  /* Pré-visualização ao vivo (coluna direita) */
  .live-card {
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .live-card-top {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .live-date-box {
    width: 3.1rem;
    padding: 0.45rem 0.35rem;
    border-radius: var(--radius-md);
    background-color: var(--color-hero-bg);
    color: var(--color-hero-text);
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.1;
    flex-shrink: 0;
  }

  .live-day {
    font-size: var(--text-base);
    font-weight: 800;
  }

  .live-month {
    font-size: 0.625rem;
    font-weight: 700;
    color: var(--color-primary);
    letter-spacing: 0.05em;
  }

  .live-info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .live-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    line-height: 1.3;
  }

  .live-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.35;
  }

  .live-card-status {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border);
    flex-wrap: wrap;
  }

  .pending-pill {
    padding: 0.2rem 0.55rem;
    border-radius: var(--radius-sm);
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
    font-size: 0.6875rem;
    font-weight: 700;
  }

  .status-text {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .impact-card {
    padding: var(--space-4);
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .impact-card.load-low {
    background-color: var(--color-load-low-bg);
    color: var(--color-load-low-text);
  }

  .impact-card.load-medium {
    background-color: var(--color-load-medium-bg);
    color: var(--color-load-medium-text);
  }

  .impact-card.load-high {
    background-color: var(--color-load-high-bg);
    color: var(--color-load-high-text);
    border-color: var(--color-load-high-border);
  }

  .impact-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    font-size: var(--text-sm);
  }

  .impact-delta {
    padding: 0.15rem 0.5rem;
    border-radius: var(--radius-pill);
    background-color: var(--color-surface-glass);
    font-size: var(--text-xs);
    font-weight: 800;
  }

  .impact-desc {
    margin: 0;
    font-size: var(--text-xs);
    line-height: 1.4;
  }

  .form-error {
    margin: 0;
    padding: var(--space-3);
    border-radius: var(--radius-md);
    background-color: var(--color-danger-bg);
    border: 1px solid var(--color-danger-border);
    color: var(--color-danger);
    font-size: var(--text-xs);
    font-weight: 600;
  }

  .modal-actions {
    margin-top: auto;
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--space-3);
  }

  @media (min-width: 640px) {
    .two-cols {
      grid-template-columns: 1.1fr 1fr;
    }

    .three-cols {
      grid-template-columns: 1.3fr 1fr 0.7fr;
    }
  }
</style>
