import { useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  DatePicker,
  Empty,
  Input,
  Popconfirm,
  Select,
  Space,
  Spin,
  Switch,
  Tag,
  Tooltip,
  message,
} from "antd";
import {
  Check,
  Edit3,
  Plane,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { FixedSizeList as List } from "react-window";
import dayjs from "dayjs";
import flightsSeed from "../flights.json";

const { RangePicker } = DatePicker;

const DAYS = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 7, label: "Sun" },
];

const COLUMNS = [
  { key: "select", label: "", width: 48 },
  { key: "flight", label: "Flight", width: 126 },
  { key: "route", label: "Route", width: 150 },
  { key: "time", label: "Time", width: 180 },
  { key: "days", label: "Days", width: 210 },
  { key: "bodyType", label: "Body", width: 130 },
  { key: "period", label: "Operational period", width: 260 },
  { key: "status", label: "Status", width: 150 },
  { key: "actions", label: "Actions", width: 170 },
];

const GRID_WIDTH = COLUMNS.reduce((sum, column) => sum + column.width, 0);

const emptyFilters = {
  range: null,
  days: [],
  status: null,
  aoc: null,
  bodyType: null,
};

function dateOverlaps(flight, range) {
  if (!range) return true;
  const [from, to] = range;
  if (!from && !to) return true;
  const flightStart = dayjs(flight.startDate);
  const flightEnd = dayjs(flight.endDate);
  const filterStart = from ? from.startOf("day") : dayjs("1900-01-01");
  const filterEnd = to ? to.endOf("day") : dayjs("2999-12-31");
  return flightStart.isBefore(filterEnd) && flightEnd.isAfter(filterStart);
}

function dayMatches(flight, selectedDays) {
  return (
    selectedDays.length === 0 ||
    flight.daysOfOperation.some((day) => selectedDays.includes(day))
  );
}

function formatBodyType(value) {
  return value === "wide_body" ? "Wide body" : "Narrow body";
}

function Stat({ label, value }) {
  return (
    <div className="min-w-0 border-l border-slate-200 pl-4">
      <div className="text-[11px] font-semibold uppercase tracking-normal text-slate-500">
        {label}
      </div>
      <div className="mt-1 truncate text-xl font-semibold text-ink">{value}</div>
    </div>
  );
}

function Cell({ width, children, className = "" }) {
  return (
    <div
      className={`flex min-w-0 items-center px-3 ${className}`}
      style={{ width }}
    >
      {children}
    </div>
  );
}

function FlightRow({ index, style, data }) {
  const flight = data.flights[index];
  const isSelected = data.selectedIds.includes(flight.id);
  const isEditing = data.editingId === flight.id;
  const draft = data.draftById[flight.id] || flight;
  const isSaving = data.savingIds.includes(flight.id);
  const hasError = data.errorIds.includes(flight.id);

  return (
    <div style={style}>
      <div
        className={`mx-3 my-1 flex h-[68px] border-b border-slate-100 bg-white text-sm transition ${
          isEditing ? "bg-amber-50" : ""
        } ${hasError ? "border-l-4 border-l-red-500" : ""}`}
        style={{ width: GRID_WIDTH }}
      >
        <Cell width={COLUMNS[0].width} className="justify-center">
          <Checkbox
            checked={isSelected}
            onChange={(event) => data.onSelect(flight.id, event.target.checked)}
          />
        </Cell>
        <Cell width={COLUMNS[1].width}>
          <div className="min-w-0">
            <div className="font-semibold text-ink">{flight.aoc} {flight.flightNumber}</div>
            <div className="text-xs text-slate-500">{flight.id}</div>
          </div>
        </Cell>
        <Cell width={COLUMNS[2].width}>
          <div className="font-medium text-slate-800">
            {flight.origin} <span className="text-slate-400">to</span> {flight.destination}
          </div>
        </Cell>
        <Cell width={COLUMNS[3].width}>
          {isEditing ? (
            <Space.Compact className="w-full">
              <Input
                aria-label="STD"
                value={draft.std}
                onChange={(event) =>
                  data.onDraft(flight.id, { std: event.target.value })
                }
              />
              <Input
                aria-label="STA"
                value={draft.sta}
                onChange={(event) =>
                  data.onDraft(flight.id, { sta: event.target.value })
                }
              />
            </Space.Compact>
          ) : (
            <div>
              <div className="font-medium text-slate-800">{flight.std} - {flight.sta}</div>
              <div className="text-xs text-slate-500">STD / STA</div>
            </div>
          )}
        </Cell>
        <Cell width={COLUMNS[4].width}>
          <div className="flex flex-wrap gap-1">
            {DAYS.map((day) => (
              <span
                key={day.value}
                className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                  flight.daysOfOperation.includes(day.value)
                    ? "bg-teal-50 text-teal-700"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {day.label}
              </span>
            ))}
          </div>
        </Cell>
        <Cell width={COLUMNS[5].width}>
          <Tag color={flight.bodyType === "wide_body" ? "gold" : "cyan"}>
            {formatBodyType(flight.bodyType)}
          </Tag>
        </Cell>
        <Cell width={COLUMNS[6].width}>
          {isEditing ? (
            <Space.Compact className="w-full">
              <DatePicker
                value={dayjs(draft.startDate)}
                onChange={(date) =>
                  data.onDraft(flight.id, {
                    startDate: date ? date.format("YYYY-MM-DD") : flight.startDate,
                  })
                }
              />
              <DatePicker
                value={dayjs(draft.endDate)}
                onChange={(date) =>
                  data.onDraft(flight.id, {
                    endDate: date ? date.format("YYYY-MM-DD") : flight.endDate,
                  })
                }
              />
            </Space.Compact>
          ) : (
            <div>
              <div className="font-medium text-slate-800">
                {flight.startDate} - {flight.endDate}
              </div>
              {hasError && <div className="text-xs text-red-600">Save failed, reverted</div>}
            </div>
          )}
        </Cell>
        <Cell width={COLUMNS[7].width}>
          {isEditing ? (
            <Select
              value={draft.status}
              options={[
                { value: "Active", label: "Active" },
                { value: "Inactive", label: "Inactive" },
              ]}
              onChange={(status) => data.onDraft(flight.id, { status })}
            />
          ) : (
            <div className="flex items-center gap-2">
              <Switch
                checked={flight.status === "Active"}
                checkedChildren="Active"
                unCheckedChildren="Inactive"
                onChange={(checked) =>
                  data.onStatusToggle(flight.id, checked ? "Active" : "Inactive")
                }
              />
            </div>
          )}
        </Cell>
        <Cell width={COLUMNS[8].width}>
          {isSaving ? (
            <Spin size="small" />
          ) : isEditing ? (
            <div className="flex gap-2">
              <Tooltip title="Save">
                <Button
                  type="primary"
                  icon={<Check size={16} />}
                  onClick={() => data.onSave(flight.id)}
                />
              </Tooltip>
              <Tooltip title="Cancel">
                <Button icon={<X size={16} />} onClick={() => data.onCancel(flight.id)} />
              </Tooltip>
            </div>
          ) : (
            <div className="flex gap-2">
              <Tooltip title="Edit">
                <Button icon={<Edit3 size={16} />} onClick={() => data.onEdit(flight)} />
              </Tooltip>
              <Popconfirm
                title="Delete flight?"
                okText="Delete"
                okButtonProps={{ danger: true }}
                onConfirm={() => data.onDelete([flight.id])}
              >
                <Tooltip title="Delete">
                  <Button danger icon={<Trash2 size={16} />} />
                </Tooltip>
              </Popconfirm>
            </div>
          )}
        </Cell>
      </div>
    </div>
  );
}

export default function App() {
  const [flights, setFlights] = useState(() => flightsSeed.flights);
  const [filters, setFilters] = useState(emptyFilters);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [draftById, setDraftById] = useState({});
  const [savingIds, setSavingIds] = useState([]);
  const [errorIds, setErrorIds] = useState([]);
  const [messageApi, contextHolder] = message.useMessage();

  const aocOptions = useMemo(
    () =>
      [...new Set(flights.map((flight) => flight.aoc))]
        .sort()
        .map((aoc) => ({ value: aoc, label: aoc })),
    [flights]
  );

  const filteredFlights = useMemo(() => {
    const query = search.trim().toLowerCase();
    return flights.filter((flight) => {
      const matchesSearch =
        !query ||
        flight.flightNumber.toLowerCase().includes(query) ||
        flight.origin.toLowerCase().includes(query) ||
        flight.destination.toLowerCase().includes(query);

      return (
        matchesSearch &&
        dateOverlaps(flight, filters.range) &&
        dayMatches(flight, filters.days) &&
        (!filters.status || flight.status === filters.status) &&
        (!filters.aoc || flight.aoc === filters.aoc) &&
        (!filters.bodyType || flight.bodyType === filters.bodyType)
      );
    });
  }, [flights, filters, search]);

  const visibleSelectedCount = filteredFlights.filter((flight) =>
    selectedIds.includes(flight.id)
  ).length;
  const allVisibleSelected =
    filteredFlights.length > 0 && visibleSelectedCount === filteredFlights.length;
  const activeCount = flights.filter((flight) => flight.status === "Active").length;

  const updateFilter = (key, value) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const selectVisible = (checked) => {
    const visibleIds = filteredFlights.map((flight) => flight.id);
    setSelectedIds((current) =>
      checked
        ? [...new Set([...current, ...visibleIds])]
        : current.filter((id) => !visibleIds.includes(id))
    );
  };

  const deleteFlights = (ids) => {
    setFlights((current) => current.filter((flight) => !ids.includes(flight.id)));
    setSelectedIds((current) => current.filter((id) => !ids.includes(id)));
    if (ids.includes(editingId)) setEditingId(null);
    messageApi.success(ids.length === 1 ? "Flight deleted" : `${ids.length} flights deleted`);
  };

  const startEdit = (flight) => {
    setEditingId(flight.id);
    setDraftById({ [flight.id]: { ...flight } });
    setErrorIds((current) => current.filter((id) => id !== flight.id));
  };

  const updateDraft = (id, patch) => {
    setDraftById((current) => ({
      ...current,
      [id]: { ...current[id], ...patch },
    }));
  };

  const cancelEdit = (id) => {
    setEditingId(null);
    setDraftById((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  };

  const saveEdit = async (id) => {
    const draft = draftById[id];
    if (!draft) return;

    setSavingIds((current) => [...current, id]);
    setErrorIds((current) => current.filter((errorId) => errorId !== id));
    await new Promise((resolve) => setTimeout(resolve, 650));

    const failed = Math.random() < 0.12;
    if (failed) {
      setSavingIds((current) => current.filter((savingId) => savingId !== id));
      setErrorIds((current) => [...new Set([...current, id])]);
      cancelEdit(id);
      messageApi.error("Save failed. Original values restored.");
      return;
    }

    setFlights((current) =>
      current.map((flight) => (flight.id === id ? { ...flight, ...draft } : flight))
    );
    setSavingIds((current) => current.filter((savingId) => savingId !== id));
    cancelEdit(id);
    messageApi.success("Flight updated");
  };

  const rowData = {
    flights: filteredFlights,
    selectedIds,
    editingId,
    draftById,
    savingIds,
    errorIds,
    onSelect: (id, checked) =>
      setSelectedIds((current) =>
        checked ? [...current, id] : current.filter((selectedId) => selectedId !== id)
      ),
    onStatusToggle: (id, status) =>
      setFlights((current) =>
        current.map((flight) => (flight.id === id ? { ...flight, status } : flight))
      ),
    onEdit: startEdit,
    onDraft: updateDraft,
    onCancel: cancelEdit,
    onSave: saveEdit,
    onDelete: deleteFlights,
  };

  return (
    <main className="min-h-screen bg-[#f4f7f5]">
      {contextHolder}
      <section className="mx-auto flex max-w-[1480px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded bg-teal-700 px-3 py-1 text-xs font-semibold uppercase tracking-normal text-white">
              <Plane size={14} /> Teleport Ops
            </div>
            <h1 className="text-3xl font-semibold tracking-normal text-ink">
              Flight Schedule Management
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Manage schedules, operating periods, aircraft body type, and status across the local flight dataset.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 rounded border border-slate-200 bg-white px-4 py-3 shadow-panel sm:grid-cols-4">
            <Stat label="Total" value={flights.length} />
            <Stat label="Visible" value={filteredFlights.length} />
            <Stat label="Active" value={activeCount} />
            <Stat label="Selected" value={selectedIds.length} />
          </div>
        </div>

        <div className="grid gap-3 rounded border border-slate-200 bg-white p-4 shadow-panel lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_auto]">
          <Input
            allowClear
            prefix={<Search size={16} />}
            placeholder="Search flight, origin, destination"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <RangePicker
            value={filters.range}
            onChange={(range) => updateFilter("range", range)}
          />
          <Select
            allowClear
            mode="multiple"
            maxTagCount="responsive"
            placeholder="Days"
            value={filters.days}
            options={DAYS}
            onChange={(days) => updateFilter("days", days)}
          />
          <Select
            allowClear
            placeholder="AOC"
            value={filters.aoc}
            options={aocOptions}
            onChange={(aoc) => updateFilter("aoc", aoc)}
          />
          <Select
            allowClear
            placeholder="Status"
            value={filters.status}
            options={[
              { value: "Active", label: "Active" },
              { value: "Inactive", label: "Inactive" },
            ]}
            onChange={(status) => updateFilter("status", status)}
          />
          <div className="flex gap-2">
            <Select
              allowClear
              placeholder="Body"
              value={filters.bodyType}
              options={[
                { value: "narrow_body", label: "Narrow body" },
                { value: "wide_body", label: "Wide body" },
              ]}
              onChange={(bodyType) => updateFilter("bodyType", bodyType)}
            />
            <Tooltip title="Clear all">
              <Button
                icon={<RotateCcw size={16} />}
                onClick={() => {
                  setFilters(emptyFilters);
                  setSearch("");
                }}
              />
            </Tooltip>
          </div>
        </div>

        <div className="rounded border border-slate-200 bg-white shadow-panel">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Checkbox checked={allVisibleSelected} onChange={(event) => selectVisible(event.target.checked)}>
                Select visible
              </Checkbox>
              <span className="text-sm text-slate-500">{visibleSelectedCount} selected in current view</span>
            </div>
            <Popconfirm
              title="Delete selected flights?"
              okText="Delete"
              okButtonProps={{ danger: true }}
              disabled={selectedIds.length === 0}
              onConfirm={() => deleteFlights(selectedIds)}
            >
              <Button danger icon={<Trash2 size={16} />} disabled={selectedIds.length === 0}>
                Delete selected
              </Button>
            </Popconfirm>
          </div>

          <div className="flight-grid-scrollbar overflow-x-auto">
            <div className="mx-3 flex h-11 items-center border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-normal text-slate-500" style={{ width: GRID_WIDTH }}>
              {COLUMNS.map((column) => (
                <Cell key={column.key} width={column.width}>
                  {column.label}
                </Cell>
              ))}
            </div>
            {filteredFlights.length > 0 ? (
              <List
                className="flight-grid-scrollbar"
                height={Math.min(620, Math.max(220, filteredFlights.length * 76))}
                itemCount={filteredFlights.length}
                itemSize={76}
                itemData={rowData}
                width={GRID_WIDTH + 24}
              >
                {FlightRow}
              </List>
            ) : (
              <div className="flex h-72 items-center justify-center" style={{ width: GRID_WIDTH }}>
                <Empty description="No flights match the current filters" />
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
