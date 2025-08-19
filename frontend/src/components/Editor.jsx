import ReactQuill from 'react-quill'

export default function Editor({ value, onChange }) {
	return (
		<ReactQuill
			theme='snow'
			value={value}
			onChange={onChange}
			style={{ height: 220, marginBottom: 42, color: 'black' }}
		/>
	)
}
