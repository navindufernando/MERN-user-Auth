export async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({ success: false, message: "Unexpected server response" }));
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}
