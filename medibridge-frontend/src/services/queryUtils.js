export const readErrorMessage = (error, fallback = 'Something went wrong.') => {
  const data = error?.response?.data

  if (typeof data === 'string' && data.trim()) {
    return data
  }

  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message
    }

    const values = Object.values(data).filter((value) => typeof value === 'string' && value.trim())
    if (values.length > 0) {
      return values[0]
    }
  }

  return error?.message || fallback
}
