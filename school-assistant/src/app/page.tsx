'use client';

import { useMemo, useReducer, useState, type FormEvent, type ReactNode } from 'react';
import { initialState } from '@/lib/sampleData';
import { schoolReducer } from '@/lib/state';
import {
  ClassSchedule,
  Cycle,
  FinanceRecord,
  Guardian,
  StaffMember,
  Student,
  SupplyOrder,
  Teacher,
  WorkShift
} from '@/lib/types';

type TabId =
  | 'dashboard'
  | 'students'
  | 'teachers'
  | 'guardians'
  | 'staff'
  | 'classes'
  | 'work'
  | 'finance'
  | 'supplies'
  | 'events';

const tabs: { id: TabId; label: string; description: string }[] = [
  { id: 'dashboard', label: 'Vue d’ensemble', description: 'Synthèse des informations clés de l’école' },
  { id: 'students', label: 'Élèves', description: 'Gestion des dossiers élèves et des besoins spécifiques' },
  { id: 'teachers', label: 'Enseignants', description: 'Coordination des classes et des matières' },
  { id: 'guardians', label: 'Responsables', description: 'Suivi des contacts parents et responsables légaux' },
  { id: 'staff', label: 'Personnel', description: 'Organisation de l’équipe administrative et de soutien' },
  { id: 'classes', label: 'Horaires des cours', description: 'Planification des cours et occupation des classes' },
  { id: 'work', label: 'Horaires de travail', description: 'Planning des garderies, surveillances et administration' },
  { id: 'finance', label: 'Finances', description: 'Suivi budgétaire, dépenses et investissements' },
  { id: 'supplies', label: 'Fournitures', description: 'Commandes en cours et besoins matériels' },
  { id: 'events', label: 'Événements', description: 'Conseils de classe, réunions et activités' }
];

const cycleOptions: { value: Cycle; label: string }[] = [
  { value: 'Maternel', label: 'Maternel' },
  { value: 'Primaire', label: 'Primaire' }
];

const selectClassYears = Array.from({ length: 6 }, (_, idx) => idx + 1);

const StatCard = ({ title, value, subtitle, accent }: { title: string; value: string | number; subtitle?: string; accent?: string }) => (
  <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
    <div className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</div>
    <div className="mt-2 text-3xl font-bold text-slate-900">{value}</div>
    {subtitle ? <div className="mt-3 text-sm text-slate-500">{subtitle}</div> : null}
    {accent ? <div className="mt-4 h-1 w-16 rounded-full" style={{ background: accent }} /> : null}
  </div>
);

const SectionHeader = ({ title, description }: { title: string; description: string }) => (
  <header>
    <h2 className="text-2xl font-semibold text-slate-900">{title}</h2>
    <p className="mt-1 text-sm text-slate-500">{description}</p>
  </header>
);

const SectionCard = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:p-8">{children}</div>
);

const Table = ({
  headers,
  rows
}: {
  headers: string[];
  rows: (ReactNode | string | number)[][];
}) => (
  <div className="overflow-hidden rounded-xl border border-slate-200">
    <table className="min-w-full divide-y divide-slate-200">
      <thead className="bg-slate-50">
        <tr>
          {headers.map((header) => (
            <th key={header} scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-200 bg-white">
        {rows.map((row, idx) => (
          <tr key={idx} className="hover:bg-slate-50">
            {row.map((cell, cellIdx) => (
              <td key={cellIdx} className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const SectionLayout = ({ children, actions }: { children: ReactNode; actions?: ReactNode }) => (
  <div className="mt-6 grid gap-6 lg:grid-cols-[2fr,1fr]">
    <div className="space-y-6">{children}</div>
    <div className="space-y-6">{actions}</div>
  </div>
);

export default function Home() {
  const [state, dispatch] = useReducer(schoolReducer, initialState);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');

  const financeSummary = useMemo(() => {
    const total = state.finance.reduce((acc, record) => acc + record.amount, 0);
    const income = state.finance.filter((record) => record.amount > 0).reduce((acc, record) => acc + record.amount, 0);
    const expenses = state.finance.filter((record) => record.amount < 0).reduce((acc, record) => acc + record.amount, 0);
    return { total, income, expenses };
  }, [state.finance]);

  const teacherById = useMemo(() => Object.fromEntries(state.teachers.map((teacher) => [teacher.id, teacher])), [state.teachers]);
  const guardianById = useMemo(() => Object.fromEntries(state.guardians.map((guardian) => [guardian.id, guardian])), [state.guardians]);
  const staffById = useMemo(() => Object.fromEntries(state.staff.map((member) => [member.id, member])), [state.staff]);

  const renderDashboard = () => (
    <SectionLayout>
      <SectionCard>
        <SectionHeader title="Indicateurs clés" description="Suivi global des effectifs et des ressources" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Élèves" value={state.students.length} subtitle="Répartis maternel & primaire" accent="#2563eb" />
          <StatCard title="Enseignants" value={state.teachers.length} subtitle="Classes actives" accent="#0891b2" />
          <StatCard title="Personnel" value={state.staff.length} subtitle="Administration & soutien" accent="#16a34a" />
          <StatCard title="Solde" value={`${financeSummary.total.toLocaleString('fr-BE', { style: 'currency', currency: 'EUR' })}`} subtitle="Budget global" accent="#f97316" />
        </div>
      </SectionCard>

      <SectionCard>
        <SectionHeader title="Événements à venir" description="Préparez les réunions et activités de la semaine" />
        <div className="mt-4 space-y-4">
          {state.events
            .slice()
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((event) => (
              <div key={event.id} className="flex items-start justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <div className="text-sm uppercase tracking-wide text-slate-500">{new Date(event.date).toLocaleDateString('fr-BE')}</div>
                  <div className="text-lg font-semibold text-slate-900">{event.title}</div>
                  <div className="text-sm text-slate-600">{event.audience}</div>
                  {event.notes ? <p className="mt-2 text-sm text-slate-500">{event.notes}</p> : null}
                </div>
                <div className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                  {teacherById[event.ownerId]?.firstName ?? 'Direction'}
                </div>
              </div>
            ))}
        </div>
      </SectionCard>
    </SectionLayout>
  );

  const StudentsSection = () => {
    const [form, setForm] = useState<Omit<Student, 'id'>>({
      firstName: '',
      lastName: '',
      birthDate: '',
      cycle: 'Primaire',
      year: 1,
      teacherId: state.teachers[0]?.id ?? '',
      guardians: [],
      needs: ''
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!form.firstName || !form.lastName || !form.birthDate || !form.teacherId) {
        return;
      }
      dispatch({ type: 'addStudent', payload: form });
      setForm({ ...form, firstName: '', lastName: '', birthDate: '', guardians: [], needs: '' });
    };

    const toggleGuardian = (guardianId: string) => {
      setForm((prev) => ({
        ...prev,
        guardians: prev.guardians.includes(guardianId)
          ? prev.guardians.filter((id) => id !== guardianId)
          : [...prev.guardians, guardianId]
      }));
    };

    return (
      <SectionLayout
        actions={
          <SectionCard>
            <SectionHeader title="Ajouter un élève" description="Enregistrez un nouvel élève et assignez ses responsables" />
            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Prénom
                  <input
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                    value={form.firstName}
                    onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                    required
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Nom
                  <input
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                    value={form.lastName}
                    onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                    required
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Date de naissance
                  <input
                    type="date"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                    value={form.birthDate}
                    onChange={(event) => setForm({ ...form, birthDate: event.target.value })}
                    required
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Cycle
                  <select
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                    value={form.cycle}
                    onChange={(event) => setForm({ ...form, cycle: event.target.value as Cycle })}
                  >
                    {cycleOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Année
                  <select
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                    value={form.year}
                    onChange={(event) => setForm({ ...form, year: Number(event.target.value) })}
                  >
                    {selectClassYears.map((year) => (
                      <option key={year} value={year}>
                        {`P${year}`}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Enseignant référent
                  <select
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                    value={form.teacherId}
                    onChange={(event) => setForm({ ...form, teacherId: event.target.value })}
                    required
                  >
                    {state.teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.firstName} {teacher.lastName} ({teacher.classroom})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-slate-700">Personnes responsables</legend>
                <div className="rounded-lg border border-slate-200 p-3">
                  {state.guardians.length === 0 ? (
                    <p className="text-sm text-slate-500">Aucun responsable enregistré pour le moment.</p>
                  ) : (
                    <div className="grid gap-2">
                      {state.guardians.map((guardian) => (
                        <label key={guardian.id} className="flex items-center gap-2 text-sm text-slate-600">
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            checked={form.guardians.includes(guardian.id)}
                            onChange={() => toggleGuardian(guardian.id)}
                          />
                          {guardian.firstName} {guardian.lastName}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </fieldset>

              <label className="text-sm font-medium text-slate-700">
                Besoins spécifiques
                <textarea
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                  rows={3}
                  value={form.needs ?? ''}
                  onChange={(event) => setForm({ ...form, needs: event.target.value })}
                  placeholder="Ex: suivi logopédie, différenciation, PIA"
                />
              </label>

              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
              >
                Enregistrer l’élève
              </button>
            </form>
          </SectionCard>
        }
      >
        <SectionCard>
          <SectionHeader title="Liste des élèves" description="Visualisez les effectifs par classe et cycle" />
          <div className="mt-4 space-y-4">
            <Table
              headers={["Nom", "Cycle", "Année", "Enseignant", "Responsables", "Besoins"]}
              rows={state.students.map((student) => [
                `${student.firstName} ${student.lastName}`,
                student.cycle,
                `P${student.year}`,
                teacherById[student.teacherId] ? `${teacherById[student.teacherId].firstName} ${teacherById[student.teacherId].lastName}` : '—',
                student.guardians.map((guardianId) => guardianById[guardianId]?.lastName ?? '').filter(Boolean).join(', '),
                student.needs ?? '—'
              ])}
            />
          </div>
        </SectionCard>
      </SectionLayout>
    );
  };

  const TeachersSection = () => {
    const [form, setForm] = useState<Omit<Teacher, 'id'>>({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      subjects: [],
      cycle: 'Primaire',
      classroom: ''
    });
    const [subjectInput, setSubjectInput] = useState('');
    const teacherRows = state.teachers.map((teacher) => [
      `${teacher.firstName} ${teacher.lastName}`,
      teacher.cycle,
      teacher.classroom || '—',
      teacher.subjects.join(', '),
      (
        <div key={`teacher-contact-${teacher.id}`} className="text-sm">
          <div>{teacher.email}</div>
          <div className="text-slate-500">{teacher.phone}</div>
        </div>
      )
    ]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!form.firstName || !form.lastName || !form.email) {
        return;
      }
      dispatch({ type: 'addTeacher', payload: form });
      setForm({ firstName: '', lastName: '', email: '', phone: '', subjects: [], cycle: 'Primaire', classroom: '' });
      setSubjectInput('');
    };

    const addSubject = () => {
      if (!subjectInput) return;
      setForm((prev) => ({ ...prev, subjects: [...prev.subjects, subjectInput] }));
      setSubjectInput('');
    };

    const removeSubject = (subject: string) => {
      setForm((prev) => ({ ...prev, subjects: prev.subjects.filter((item) => item !== subject) }));
    };

    return (
      <SectionLayout
        actions={
          <SectionCard>
            <SectionHeader title="Ajouter un enseignant" description="Planifiez les cours et classes assignées" />
            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Prénom
                  <input
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
                    value={form.firstName}
                    onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                    required
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Nom
                  <input
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
                    value={form.lastName}
                    onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                    required
                  />
                </label>
              </div>
              <label className="text-sm font-medium text-slate-700">
                E-mail professionnel
                <input
                  type="email"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Téléphone
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Cycle
                  <select
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
                    value={form.cycle}
                    onChange={(event) => setForm({ ...form, cycle: event.target.value as Cycle })}
                  >
                    {cycleOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Classe attribuée
                  <input
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
                    value={form.classroom}
                    onChange={(event) => setForm({ ...form, classroom: event.target.value })}
                    placeholder="Ex: P4B"
                  />
                </label>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-700">Matières</span>
                <div className="mt-2 flex gap-2">
                  <input
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
                    value={subjectInput}
                    onChange={(event) => setSubjectInput(event.target.value)}
                    placeholder="Ajoutez une matière"
                  />
                  <button
                    type="button"
                    className="rounded-lg bg-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-300"
                    onClick={addSubject}
                  >
                    Ajouter
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {form.subjects.map((subject) => (
                    <span key={subject} className="flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-xs text-indigo-700">
                      {subject}
                      <button type="button" onClick={() => removeSubject(subject)} className="text-indigo-500 hover:text-indigo-700">
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-700">
                Enregistrer l’enseignant
              </button>
            </form>
          </SectionCard>
        }
      >
        <SectionCard>
          <SectionHeader title="Équipe pédagogique" description="Affectation des classes et matières" />
          <div className="mt-4">
            <Table headers={["Nom", "Cycle", "Classe", "Matières", "Contact"]} rows={teacherRows} />
          </div>
        </SectionCard>
      </SectionLayout>
    );
  };

  const GuardiansSection = () => {
    const [form, setForm] = useState<Omit<Guardian, 'id'>>({
      firstName: '',
      lastName: '',
      relationship: 'Parent',
      phone: '',
      email: '',
      address: ''
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!form.firstName || !form.lastName || !form.phone) {
        return;
      }
      dispatch({ type: 'addGuardian', payload: form });
      setForm({ firstName: '', lastName: '', relationship: 'Parent', phone: '', email: '', address: '' });
    };

    return (
      <SectionLayout
        actions={
          <SectionCard>
            <SectionHeader title="Ajouter un responsable" description="Coordonnées de contact et lien avec l’élève" />
            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Prénom
                  <input
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                    value={form.firstName}
                    onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                    required
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Nom
                  <input
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                    value={form.lastName}
                    onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                    required
                  />
                </label>
              </div>
              <label className="text-sm font-medium text-slate-700">
                Lien
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  value={form.relationship}
                  onChange={(event) => setForm({ ...form, relationship: event.target.value })}
                  placeholder="Mère, père, tuteur..."
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Téléphone
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Adresse e-mail
                <input
                  type="email"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Adresse postale
                <textarea
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  rows={3}
                  value={form.address}
                  onChange={(event) => setForm({ ...form, address: event.target.value })}
                />
              </label>
              <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-700">
                Ajouter le contact
              </button>
            </form>
          </SectionCard>
        }
      >
        <SectionCard>
          <SectionHeader title="Carnet de contacts" description="Coordonnées des parents et responsables" />
          <div className="mt-4">
            <Table
              headers={["Nom", "Lien", "Téléphone", "E-mail", "Adresse"]}
              rows={state.guardians.map((guardian) => [
                `${guardian.firstName} ${guardian.lastName}`,
                guardian.relationship,
                guardian.phone,
                guardian.email,
                guardian.address
              ])}
            />
          </div>
        </SectionCard>
      </SectionLayout>
    );
  };

  const StaffSection = () => {
    const [form, setForm] = useState<Omit<StaffMember, 'id'>>({
      firstName: '',
      lastName: '',
      role: '',
      phone: '',
      email: '',
      schedule: ''
    });
    const staffRows = state.staff.map((member) => [
      `${member.firstName} ${member.lastName}`,
      member.role,
      (
        <div key={`staff-contact-${member.id}`} className="text-sm">
          <div>{member.phone}</div>
          <div className="text-slate-500">{member.email}</div>
        </div>
      ),
      member.schedule || '—'
    ]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!form.firstName || !form.lastName || !form.role) {
        return;
      }
      dispatch({ type: 'addStaff', payload: form });
      setForm({ firstName: '', lastName: '', role: '', phone: '', email: '', schedule: '' });
    };

    return (
      <SectionLayout
        actions={
          <SectionCard>
            <SectionHeader title="Ajouter un membre" description="Administration, surveillance, PSE…" />
            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Prénom
                  <input
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
                    value={form.firstName}
                    onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                    required
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Nom
                  <input
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
                    value={form.lastName}
                    onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                    required
                  />
                </label>
              </div>
              <label className="text-sm font-medium text-slate-700">
                Fonction
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
                  value={form.role}
                  onChange={(event) => setForm({ ...form, role: event.target.value })}
                  placeholder="Secrétaire, AESI, PSE…"
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Téléphone
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                E-mail
                <input
                  type="email"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Horaire
                <textarea
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
                  rows={3}
                  value={form.schedule}
                  onChange={(event) => setForm({ ...form, schedule: event.target.value })}
                  placeholder="Ex: Lun-Ven 7h30-16h (garderie)"
                />
              </label>
              <button type="submit" className="w-full rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-purple-700">
                Ajouter au personnel
              </button>
            </form>
          </SectionCard>
        }
      >
        <SectionCard>
          <SectionHeader title="Personnel" description="Planification des équipes de soutien" />
          <div className="mt-4">
            <Table headers={["Nom", "Fonction", "Contact", "Horaire"]} rows={staffRows} />
          </div>
        </SectionCard>
      </SectionLayout>
    );
  };

  const ClassesSection = () => {
    const [form, setForm] = useState<Omit<ClassSchedule, 'id'>>({
      classroom: state.teachers[0]?.classroom ?? '',
      day: 'Lundi',
      startTime: '08:30',
      endTime: '10:15',
      subject: '',
      teacherId: state.teachers[0]?.id ?? ''
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!form.classroom || !form.subject) {
        return;
      }
      dispatch({ type: 'addClassSchedule', payload: form });
      setForm({ ...form, subject: '' });
    };

    return (
      <SectionLayout
        actions={
          <SectionCard>
            <SectionHeader title="Planifier un cours" description="Occupation des locaux et disciplines" />
            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <label className="text-sm font-medium text-slate-700">
                Classe
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  value={form.classroom}
                  onChange={(event) => setForm({ ...form, classroom: event.target.value })}
                >
                  {state.teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.classroom}>
                      {teacher.classroom}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Jour
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  value={form.day}
                  onChange={(event) => setForm({ ...form, day: event.target.value })}
                >
                  {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'].map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Début
                  <input
                    type="time"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    value={form.startTime}
                    onChange={(event) => setForm({ ...form, startTime: event.target.value })}
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Fin
                  <input
                    type="time"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    value={form.endTime}
                    onChange={(event) => setForm({ ...form, endTime: event.target.value })}
                  />
                </label>
              </div>
              <label className="text-sm font-medium text-slate-700">
                Discipline
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  value={form.subject}
                  onChange={(event) => setForm({ ...form, subject: event.target.value })}
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Enseignant
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  value={form.teacherId}
                  onChange={(event) => setForm({ ...form, teacherId: event.target.value })}
                >
                  {state.teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.firstName} {teacher.lastName}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="w-full rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-sky-700">
                Ajouter le créneau
              </button>
            </form>
          </SectionCard>
        }
      >
        <SectionCard>
          <SectionHeader title="Horaires des cours" description="Synthèse par classe" />
          <div className="mt-4">
            <Table
              headers={["Classe", "Jour", "Horaires", "Discipline", "Enseignant"]}
              rows={state.classSchedules.map((schedule) => [
                schedule.classroom,
                schedule.day,
                `${schedule.startTime} – ${schedule.endTime}`,
                schedule.subject,
                teacherById[schedule.teacherId] ? `${teacherById[schedule.teacherId].firstName} ${teacherById[schedule.teacherId].lastName}` : '—'
              ])}
            />
          </div>
        </SectionCard>
      </SectionLayout>
    );
  };

  const WorkSection = () => {
    const [form, setForm] = useState<Omit<WorkShift, 'id'>>({
      staffId: state.staff[0]?.id ?? '',
      day: 'Lundi',
      startTime: '07:30',
      endTime: '16:00',
      location: ''
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!form.staffId) {
        return;
      }
      dispatch({ type: 'addWorkShift', payload: form });
      setForm({ ...form, location: '' });
    };

    return (
      <SectionLayout
        actions={
          <SectionCard>
            <SectionHeader title="Planifier un service" description="Garderies, surveillance, permanence" />
            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <label className="text-sm font-medium text-slate-700">
                Personnel
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                  value={form.staffId}
                  onChange={(event) => setForm({ ...form, staffId: event.target.value })}
                >
                  {state.staff.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.firstName} {member.lastName}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Jour
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                  value={form.day}
                  onChange={(event) => setForm({ ...form, day: event.target.value })}
                >
                  {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'].map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Début
                  <input
                    type="time"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                    value={form.startTime}
                    onChange={(event) => setForm({ ...form, startTime: event.target.value })}
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Fin
                  <input
                    type="time"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                    value={form.endTime}
                    onChange={(event) => setForm({ ...form, endTime: event.target.value })}
                  />
                </label>
              </div>
              <label className="text-sm font-medium text-slate-700">
                Lieu / Mission
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                  value={form.location}
                  onChange={(event) => setForm({ ...form, location: event.target.value })}
                  placeholder="Réfectoire, accueil, administratif…"
                />
              </label>
              <button type="submit" className="w-full rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-amber-700">
                Ajouter le service
              </button>
            </form>
          </SectionCard>
        }
      >
        <SectionCard>
          <SectionHeader title="Horaires de travail" description="Coordination des équipes" />
          <div className="mt-4">
            <Table
              headers={["Personnel", "Jour", "Plage horaire", "Mission"]}
              rows={state.workShifts.map((shift) => [
                staffById[shift.staffId] ? `${staffById[shift.staffId].firstName} ${staffById[shift.staffId].lastName}` : '—',
                shift.day,
                `${shift.startTime} – ${shift.endTime}`,
                shift.location || '—'
              ])}
            />
          </div>
        </SectionCard>
      </SectionLayout>
    );
  };

  const FinanceSection = () => {
    const [form, setForm] = useState<Omit<FinanceRecord, 'id'>>({
      category: 'Subvention',
      label: '',
      amount: 0,
      date: new Date().toISOString().slice(0, 10),
      notes: ''
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!form.label) {
        return;
      }
      dispatch({ type: 'addFinance', payload: { ...form, amount: Number(form.amount) } });
      setForm({ ...form, label: '', amount: 0, notes: '' });
    };

    return (
      <SectionLayout
        actions={
          <SectionCard>
            <SectionHeader title="Enregistrer une opération" description="Crédits, factures, investissements…" />
            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <label className="text-sm font-medium text-slate-700">
                Catégorie
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value as FinanceRecord['category'] })}
                >
                  <option value="Subvention">Subvention</option>
                  <option value="Frais scolaires">Frais scolaires</option>
                  <option value="Dépense">Dépense</option>
                  <option value="Investissement">Investissement</option>
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Libellé
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
                  value={form.label}
                  onChange={(event) => setForm({ ...form, label: event.target.value })}
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Montant
                <input
                  type="number"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
                  value={form.amount}
                  onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })}
                  step="0.01"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Date
                <input
                  type="date"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
                  value={form.date}
                  onChange={(event) => setForm({ ...form, date: event.target.value })}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Commentaire
                <textarea
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
                  rows={3}
                  value={form.notes ?? ''}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                />
              </label>
              <button type="submit" className="w-full rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-rose-700">
                Ajouter le mouvement
              </button>
            </form>
          </SectionCard>
        }
      >
        <SectionCard>
          <SectionHeader title="Situation financière" description="Suivi des flux de trésorerie" />
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <StatCard title="Solde" value={`${financeSummary.total.toLocaleString('fr-BE', { style: 'currency', currency: 'EUR' })}`} />
            <StatCard title="Recettes" value={`${financeSummary.income.toLocaleString('fr-BE', { style: 'currency', currency: 'EUR' })}`} />
            <StatCard title="Dépenses" value={`${financeSummary.expenses.toLocaleString('fr-BE', { style: 'currency', currency: 'EUR' })}`} />
          </div>
          <div className="mt-6">
            <Table
              headers={["Date", "Catégorie", "Libellé", "Montant", "Notes"]}
              rows={state.finance
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((record) => [
                  new Date(record.date).toLocaleDateString('fr-BE'),
                  record.category,
                  record.label,
                  record.amount.toLocaleString('fr-BE', { style: 'currency', currency: 'EUR' }),
                  record.notes ?? '—'
                ])}
            />
          </div>
        </SectionCard>
      </SectionLayout>
    );
  };

  const SuppliesSection = () => {
    const [form, setForm] = useState<Omit<SupplyOrder, 'id'>>({
      item: '',
      quantity: 1,
      supplier: '',
      status: 'En attente',
      expectedDate: new Date().toISOString().slice(0, 10)
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!form.item) {
        return;
      }
      dispatch({ type: 'addSupply', payload: form });
      setForm({ item: '', quantity: 1, supplier: '', status: 'En attente', expectedDate: new Date().toISOString().slice(0, 10) });
    };

    return (
      <SectionLayout
        actions={
          <SectionCard>
            <SectionHeader title="Nouvelle commande" description="Matériel pédagogique, fournitures, entretien" />
            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <label className="text-sm font-medium text-slate-700">
                Article
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  value={form.item}
                  onChange={(event) => setForm({ ...form, item: event.target.value })}
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Quantité
                <input
                  type="number"
                  min={1}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  value={form.quantity}
                  onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Fournisseur
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  value={form.supplier}
                  onChange={(event) => setForm({ ...form, supplier: event.target.value })}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Statut
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value as SupplyOrder['status'] })}
                >
                  <option value="En attente">En attente</option>
                  <option value="Commandé">Commandé</option>
                  <option value="Reçu">Reçu</option>
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Date estimée
                <input
                  type="date"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  value={form.expectedDate}
                  onChange={(event) => setForm({ ...form, expectedDate: event.target.value })}
                />
              </label>
              <button type="submit" className="w-full rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-teal-700">
                Enregistrer la commande
              </button>
            </form>
          </SectionCard>
        }
      >
        <SectionCard>
          <SectionHeader title="Suivi des fournitures" description="État des commandes en cours" />
          <div className="mt-4">
            <Table
              headers={["Article", "Quantité", "Fournisseur", "Statut", "Date prévue"]}
              rows={state.supplies.map((order) => [
                order.item,
                order.quantity,
                order.supplier || '—',
                <span
                  key={order.id}
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                    order.status === 'Reçu'
                      ? 'bg-emerald-100 text-emerald-700'
                      : order.status === 'Commandé'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {order.status}
                </span>,
                new Date(order.expectedDate).toLocaleDateString('fr-BE')
              ])}
            />
          </div>
        </SectionCard>
      </SectionLayout>
    );
  };

  const EventsSection = () => {
    const [form, setForm] = useState({
      title: '',
      date: new Date().toISOString().slice(0, 10),
      audience: '',
      ownerId: state.teachers[0]?.id ?? '',
      notes: ''
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!form.title) {
        return;
      }
      dispatch({ type: 'addEvent', payload: form });
      setForm({ ...form, title: '', audience: '', notes: '' });
    };

    return (
      <SectionLayout
        actions={
          <SectionCard>
            <SectionHeader title="Programmer un événement" description="Conseils de classe, réunions, festivités" />
            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <label className="text-sm font-medium text-slate-700">
                Titre
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Date
                <input
                  type="date"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  value={form.date}
                  onChange={(event) => setForm({ ...form, date: event.target.value })}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Public concerné
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  value={form.audience}
                  onChange={(event) => setForm({ ...form, audience: event.target.value })}
                  placeholder="Ex: Parents P6, enseignants maternel"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Responsable
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  value={form.ownerId}
                  onChange={(event) => setForm({ ...form, ownerId: event.target.value })}
                >
                  {state.teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.firstName} {teacher.lastName}
                    </option>
                  ))}
                  <option value="direction">Direction</option>
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Notes
                <textarea
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  rows={3}
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                />
              </label>
              <button type="submit" className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700">
                Ajouter l’événement
              </button>
            </form>
          </SectionCard>
        }
      >
        <SectionCard>
          <SectionHeader title="Calendrier" description="Vision consolidée des événements" />
          <div className="mt-4 space-y-4">
            {state.events
              .slice()
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((event) => (
                <div key={event.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm uppercase tracking-wide text-slate-500">{new Date(event.date).toLocaleDateString('fr-BE')}</div>
                  <div className="mt-1 text-lg font-semibold text-slate-800">{event.title}</div>
                  <div className="text-sm text-slate-600">{event.audience || 'Public scolaire'}</div>
                  {event.notes ? <p className="mt-2 text-sm text-slate-500">{event.notes}</p> : null}
                </div>
              ))}
          </div>
        </SectionCard>
      </SectionLayout>
    );
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'students':
        return <StudentsSection />;
      case 'teachers':
        return <TeachersSection />;
      case 'guardians':
        return <GuardiansSection />;
      case 'staff':
        return <StaffSection />;
      case 'classes':
        return <ClassesSection />;
      case 'work':
        return <WorkSection />;
      case 'finance':
        return <FinanceSection />;
      case 'supplies':
        return <SuppliesSection />;
      case 'events':
        return <EventsSection />;
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">École fondamentale</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Assistant de Gestion scolaire</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-500">
              Pilotez les élèves, les équipes, l’administratif et les finances au même endroit. Pensé pour les réalités belges (cycles maternel & primaire, dotations, garderies, relations parents).
            </p>
          </div>
          <div className="rounded-2xl bg-blue-50 p-4 text-sm text-blue-700">
            <p className="font-semibold">Raccourcis clés</p>
            <ul className="mt-2 space-y-1">
              <li>• Effectifs: {state.students.length} élèves / {state.teachers.length} classes</li>
              <li>• Prochaine réunion: {state.events[0] ? new Date(state.events[0].date).toLocaleDateString('fr-BE') : '—'}</li>
              <li>• Budget disponible: {financeSummary.total.toLocaleString('fr-BE', { style: 'currency', currency: 'EUR' })}</li>
            </ul>
          </div>
        </div>
        <nav className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 py-3 sm:flex-nowrap">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 text-sm text-slate-500">
          {tabs.find((tab) => tab.id === activeTab)?.description}
        </div>
        {renderActiveTab()}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-sm text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-6 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Établissement fondamental - Plateforme interne</p>
          <div className="flex gap-4">
            <span>Protection des données</span>
            <span>Plan numérique</span>
            <span>Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
