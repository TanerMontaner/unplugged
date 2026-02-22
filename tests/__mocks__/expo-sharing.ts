export async function isAvailableAsync(): Promise<boolean> {
  return true;
}

export async function shareAsync(
  _url: string,
  _options?: { dialogTitle?: string; mimeType?: string },
): Promise<void> {
  // no-op in tests
}
