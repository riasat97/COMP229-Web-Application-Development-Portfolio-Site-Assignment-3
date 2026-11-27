import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../lib/api'

const resources = {
  contacts: {
    label: 'Contacts',
    path: '/api/contacts',
    fields: [
      { name: 'firstname', label: 'First name', required: true },
      { name: 'lastname', label: 'Last name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'details.phone', label: 'Phone' },
      { name: 'details.message', label: 'Message', type: 'textarea' },
    ],
    summary: (record) => `${record.firstname} ${record.lastname} · ${record.email}`,
  },
  projects: {
    label: 'Projects',
    path: '/api/projects',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'firstname', label: 'First name', required: true },
      { name: 'lastname', label: 'Last name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'completion', label: 'Completion date', type: 'date' },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'details.slug', label: 'URL slug', required: true },
      { name: 'details.category', label: 'Category' },
      { name: 'details.image', label: 'Cover image URL' },
      { name: 'details.liveUrl', label: 'Live project URL' },
      { name: 'details.technologies', label: 'Technologies (comma separated)' },
    ],
    summary: (record) => `${record.title} · ${record.details?.category || 'Uncategorized'}`,
  },
  qualifications: {
    label: 'Qualifications',
    path: '/api/qualifications',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'firstname', label: 'First name', required: true },
      { name: 'lastname', label: 'Last name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'completion', label: 'Completion date', type: 'date' },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'details.dateLabel', label: 'Display date/period' },
      { name: 'details.institution', label: 'Institution' },
      { name: 'details.icon', label: 'Icon name' },
    ],
    summary: (record) => `${record.title} · ${record.details?.institution || 'Institution not set'}`,
  },
}

function emptyForm(resource) {
  return Object.fromEntries(resource.fields.map(({ name }) => [name, '']))
}

function formFromRecord(resource, record) {
  return Object.fromEntries(resource.fields.map(({ name }) => {
    const [group, field] = name.split('.')
    let value = group === 'details' ? record.details?.[field] : record[name]
    if (name === 'completion' && value) value = new Date(value).toISOString().slice(0, 10)
    if (name === 'details.technologies' && Array.isArray(value)) value = value.join(', ')
    return [name, value ?? '']
  }))
}

function payloadFromForm(resource, form) {
  const payload = { details: {} }

  for (const { name } of resource.fields) {
    const value = form[name].trim()
    if (name.startsWith('details.')) {
      const field = name.slice('details.'.length)
      payload.details[field] = field === 'technologies'
        ? value.split(',').map((technology) => technology.trim()).filter(Boolean)
        : value
    } else {
      payload[name] = name === 'completion' ? value || null : value
    }
  }

  return payload
}

function AdminPage() {
  const [resourceKey, setResourceKey] = useState('projects')
  const [records, setRecords] = useState([])
  const [form, setForm] = useState(() => emptyForm(resources.projects))
  const [selectedId, setSelectedId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const resource = resources[resourceKey]
  const selectedRecord = useMemo(
    () => records.find((record) => record._id === selectedId),
    [records, selectedId],
  )

  const loadRecords = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await apiRequest(resources[resourceKey].path)
      setRecords(result)
    } catch (requestError) {
      setError(requestError.message)
      setRecords([])
    } finally {
      setLoading(false)
    }
  }, [resourceKey])

  useEffect(() => {
    setSelectedId('')
    setForm(emptyForm(resource))
    setNotice('')
    loadRecords()
  }, [resource, loadRecords])

  function chooseResource(key) {
    setResourceKey(key)
  }

  function chooseRecord(record) {
    setSelectedId(record._id)
    setForm(formFromRecord(resource, record))
    setNotice('')
  }

  function resetForm() {
    setSelectedId('')
    setForm(emptyForm(resource))
    setError('')
    setNotice('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')

    try {
      const method = selectedId ? 'PUT' : 'POST'
      const endpoint = selectedId ? `${resource.path}/${selectedId}` : resource.path
      await apiRequest(endpoint, {
        method,
        body: JSON.stringify(payloadFromForm(resource, form)),
      })
      setSelectedId('')
      setForm(emptyForm(resource))
      setNotice(selectedId ? `${resource.label.slice(0, -1)} updated.` : `${resource.label.slice(0, -1)} created.`)
      await loadRecords()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteRecord(record) {
    if (!window.confirm(`Delete "${resource.summary(record)}"? This cannot be undone.`)) return

    setError('')
    setNotice('')
    try {
      await apiRequest(`${resource.path}/${record._id}`, { method: 'DELETE' })
      if (selectedId === record._id) resetForm()
      setNotice(`${resource.label.slice(0, -1)} deleted.`)
      await loadRecords()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="content-page admin-page">
      <section className="page-heading">
        <p className="terminal-label">$ ADMIN / CONTENT MANAGEMENT</p>
        <h1>Portfolio <span>dashboard.</span></h1>
        <p className="page-lede">Create, edit, and remove portfolio records. Changes are saved to MongoDB.</p>
      </section>

      <section className="admin-workspace">
        <div className="admin-resource-tabs" aria-label="Manage portfolio content">
          {Object.entries(resources).map(([key, item]) => (
            <button
              aria-pressed={resourceKey === key}
              className={resourceKey === key ? 'admin-tab active' : 'admin-tab'}
              key={key}
              onClick={() => chooseResource(key)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="admin-content-grid">
          <section className="admin-record-list" aria-label={`${resource.label} records`}>
            <div className="admin-panel-heading">
              <h2>{resource.label}</h2>
              <button className="outline-button" type="button" onClick={resetForm}>New</button>
            </div>
            {loading && <p role="status">Loading records…</p>}
            {!loading && records.length === 0 && <p>No records found.</p>}
            <ul>
              {records.map((record) => (
                <li className={record._id === selectedId ? 'admin-record selected' : 'admin-record'} key={record._id}>
                  <button className="admin-record-select" onClick={() => chooseRecord(record)} type="button">
                    <strong>{resource.summary(record)}</strong>
                    <span>{record._id}</span>
                  </button>
                  <button
                    aria-label={`Delete ${resource.summary(record)}`}
                    className="admin-delete-button"
                    onClick={() => deleteRecord(record)}
                    type="button"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="admin-editor">
            <div className="admin-panel-heading">
              <h2>{selectedRecord ? `Edit ${resource.label.slice(0, -1)}` : `Create ${resource.label.slice(0, -1)}`}</h2>
              {selectedRecord && <button className="outline-button" onClick={resetForm} type="button">Cancel edit</button>}
            </div>
            <form className="managed-form admin-form" onSubmit={handleSubmit}>
              {resource.fields.map((field) => {
                const [group, nestedField] = field.name.split('.')
                const name = group === 'details' ? nestedField : field.name
                const id = `admin-${field.name.replace('.', '-')}`
                const value = form[field.name]

                return (
                  <label className={field.type === 'textarea' ? 'admin-field-wide' : ''} htmlFor={id} key={field.name}>
                    {field.label}
                    {field.type === 'textarea'
                      ? <textarea id={id} name={field.name} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} required={field.required} rows="4" value={value ?? ''} />
                      : <input id={id} name={field.name} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} required={field.required} type={field.type || 'text'} value={value ?? ''} />}
                  </label>
                )
              })}
              {error && <p className="form-error" role="alert">{error}</p>}
              {notice && <p className="form-success" role="status">{notice}</p>}
              <div className="admin-form-actions">
                <button className="filled-button" disabled={saving} type="submit">
                  {saving ? 'Saving…' : selectedId ? 'Save changes' : 'Create record'}
                </button>
                <button className="outline-button" onClick={resetForm} type="button">Clear form</button>
              </div>
            </form>
          </section>
        </div>
      </section>
    </main>
  )
}

export default AdminPage
