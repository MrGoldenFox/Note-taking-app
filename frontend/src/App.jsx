import { useEffect, useMemo, useState } from 'react'
import { NotesAPI } from './api.js'
import Editor from './components/Editor.jsx'
import NoteCard from './components/NoteCard.jsx'
import SearchBar from './components/SearchBar.jsx'
import TagChips from './components/TagChips.jsx'

const emptyForm = {
	title: '',
	content: '',
	tags: '',
	pinned: false,
	archived: false,
}

export default function App() {
	const [form, setForm] = useState(emptyForm)
	const [editingId, setEditingId] = useState(null)
	const [query, setQuery] = useState({
		search: '',
		tags: [],
		sort: 'recent',
		archived: undefined,
		pinned: undefined,
	})
	const [tags, setTags] = useState([])
	const [data, setData] = useState({ items: [], total: 0 })
	const [loading, setLoading] = useState(false)

	const params = useMemo(
		() => ({
			search: query.search,
			tags: query.tags.join(','),
			sort: query.sort,
			archived: query.archived,
			pinned: query.pinned,
			limit: 50,
			page: 1,
		}),
		[query]
	)

	useEffect(() => {
		;(async () => {
			try {
				setLoading(true)
				const [list, tagList] = await Promise.all([
					NotesAPI.list(params),
					NotesAPI.tags(),
				])
				setData(list)
				setTags(tagList)
			} catch (e) {
				console.error(e)
				alert(e.message)
			} finally {
				setLoading(false)
			}
		})()
	}, [params.search, params.tags, params.sort, params.archived, params.pinned])

	const submit = async e => {
		e?.preventDefault()
		try {
			const payload = {
				title: form.title.trim() || 'Untitled',
				content: form.content,
				tags: String(form.tags || '')
					.split(',')
					.map(t => t.trim())
					.filter(Boolean),
				pinned: !!form.pinned,
				archived: !!form.archived,
			}
			if (editingId) {
				await NotesAPI.update(editingId, payload)
			} else {
				await NotesAPI.create(payload)
			}
			setForm(emptyForm)
			setEditingId(null)
			// refresh
			const list = await NotesAPI.list(params)
			setData(list)
		} catch (e) {
			alert(e.message)
		}
	}

	const onEdit = note => {
		setEditingId(note._id)
		setForm({
			title: note.title,
			content: note.content,
			tags: (note.tags || []).join(', '),
			pinned: !!note.pinned,
			archived: !!note.archived,
		})
		window.scrollTo({ top: 0, behavior: 'smooth' })
	}

	const onDelete = async id => {
		if (!confirm('Delete this note?')) return
		await NotesAPI.remove(id)
		const list = await NotesAPI.list(params)
		setData(list)
	}

	const togglePin = async note => {
		await NotesAPI.update(note._id, { pinned: !note.pinned })
		const list = await NotesAPI.list(params)
		setData(list)
	}

	const toggleArchive = async note => {
		await NotesAPI.update(note._id, { archived: !note.archived })
		const list = await NotesAPI.list(params)
		setData(list)
	}

	const toggleTagFilter = t => {
		setQuery(q => ({
			...q,
			tags: q.tags.includes(t) ? q.tags.filter(x => x !== t) : [...q.tags, t],
		}))
	}

	return (
		<div className='container'>
			<h1>📝 Note Taking App (Task 6)</h1>
			<div className='grid'>
				<div className='card'>
					<form onSubmit={submit}>
						<div className='toolbar'>
							<input
								value={form.title}
								onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
								placeholder='Title'
								style={{ width: '100%' }}
								required
							/>
							<input
								value={form.tags}
								onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
								placeholder='tags (comma separated)'
								style={{ width: '100%' }}
							/>
							<label className='tag'>
								<input
									type='checkbox'
									checked={!!form.pinned}
									onChange={e =>
										setForm(f => ({ ...f, pinned: e.target.checked }))
									}
								/>
								pinned
							</label>
							<label className='tag'>
								<input
									type='checkbox'
									checked={!!form.archived}
									onChange={e =>
										setForm(f => ({ ...f, archived: e.target.checked }))
									}
								/>
								archived
							</label>
						</div>

						<Editor
							value={form.content}
							onChange={v => setForm(f => ({ ...f, content: v }))}
						/>

						<div style={{ display: 'flex', gap: 8 }}>
							<button type='submit'>{editingId ? 'Update' : 'Create'}</button>
							<button
								type='button'
								onClick={() => {
									setForm(emptyForm)
									setEditingId(null)
								}}
							>
								Clear
							</button>
						</div>
					</form>
				</div>

				<div className='card'>
					<div className='toolbar'>
						<SearchBar
							value={query.search}
							onChange={v => setQuery(q => ({ ...q, search: v }))}
						/>
						<select
							value={query.sort}
							onChange={e => setQuery(q => ({ ...q, sort: e.target.value }))}
						>
							<option value='recent'>Recent</option>
							<option value='oldest'>Oldest</option>
							<option value='alpha'>A → Z</option>
							<option value='pinned'>Pinned first</option>
						</select>
						<select
							value={String(query.archived ?? '')}
							onChange={e =>
								setQuery(q => ({
									...q,
									archived:
										e.target.value === ''
											? undefined
											: e.target.value === 'true',
								}))
							}
						>
							<option value=''>All</option>
							<option value='false'>Active</option>
							<option value='true'>Archived</option>
						</select>
						<select
							value={String(query.pinned ?? '')}
							onChange={e =>
								setQuery(q => ({
									...q,
									pinned:
										e.target.value === ''
											? undefined
											: e.target.value === 'true',
								}))
							}
						>
							<option value=''>Any pin</option>
							<option value='true'>Pinned only</option>
							<option value='false'>Not pinned</option>
						</select>
					</div>

					<TagChips
						tags={tags}
						active={query.tags}
						onToggle={toggleTagFilter}
					/>
					{loading ? <p>Loading…</p> : null}
					<div className='list'>
						{data.items.map(n => (
							<NoteCard
								key={n._id}
								note={n}
								onEdit={onEdit}
								onDelete={onDelete}
								onTogglePin={togglePin}
								onToggleArchive={toggleArchive}
							/>
						))}
						{!loading && data.items.length === 0 ? (
							<p className='muted'>No notes found.</p>
						) : null}
					</div>
				</div>
			</div>
		</div>
	)
}
