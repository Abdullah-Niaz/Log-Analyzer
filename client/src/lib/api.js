export async function analyzeLog(file) {
  const form = new FormData();
  form.append('logFile', file);

  const response = await fetch('http://localhost:4000/api/analyze', {
    method: 'POST',
    body: form
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to analyze log file.');
  return data;
}
