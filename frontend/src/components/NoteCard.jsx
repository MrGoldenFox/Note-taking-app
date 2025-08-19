export default function NoteCard({
	note,
	onEdit,
	onDelete,
	onTogglePin,
	onToggleArchive,
}) {
	return (
		<div className='note'>
			<div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
				<strong style={{ color: 'black' }}>{note.title}</strong>
				<div style={{ display: 'flex', gap: 6 }}>
					<button onClick={() => onTogglePin(note)}>
						{note.pinned ? 'Unpin' : 'Pin'}
					</button>
					<button onClick={() => onToggleArchive(note)}>
						{note.archived ? 'Unarchive' : 'Archive'}
					</button>
					<button onClick={() => onEdit(note)}>Edit</button>
					<button onClick={() => onDelete(note._id)}>Delete</button>
				</div>
			</div>
			<div className='muted' style={{ fontSize: 12, margin: '6px 0' }}>
				{new Date(note.updatedAt).toLocaleString()}
			</div>
			<div
				dangerouslySetInnerHTML={{ __html: note.content }}
				style={{ color: 'black' }}
			/>
			<div className='chips' style={{ marginTop: 8 }}>
				{(note.tags || []).map(t => (
					<span key={t} className='tag'>
						#{t}
					</span>
				))}
				{note.archived ? <span className='tag'>archived</span> : null}
				{note.pinned ? <span className='tag'>pinned</span> : null}
			</div>
		</div>
	)
}
