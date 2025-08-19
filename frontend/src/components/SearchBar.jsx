import { useEffect, useState } from 'react'

export default function SearchBar({
	value,
	onChange,
	placeholder = 'Search...',
}) {
	const [local, setLocal] = useState(value || '')

	useEffect(() => setLocal(value || ''), [value])

	// Debounce: emit change 400ms after the user stops typing
	useEffect(() => {
		const id = setTimeout(() => onChange?.(local), 400)
		return () => clearTimeout(id)
	}, [local])

	return (
		<input
			value={local}
			onChange={e => setLocal(e.target.value)}
			placeholder={placeholder}
			aria-label='search'
			style={{ width: '100%' }}
		/>
	)
}
