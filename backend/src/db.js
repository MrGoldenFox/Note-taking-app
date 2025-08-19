import mongoose from 'mongoose'

export async function connectDB(uri, tries = 10) {
	mongoose.set('strictQuery', true)
	for (let i = 1; i <= tries; i++) {
		try {
			await mongoose.connect(uri)
			console.log('✅ MongoDB connected')
			return
		} catch (e) {
			console.warn(
				`Mongo connect failed (${i}/${tries}) – retrying in 2s...`,
				e.message
			)
			await new Promise(r => setTimeout(r, 2000))
		}
	}
	throw new Error('Could not connect to MongoDB')
}
