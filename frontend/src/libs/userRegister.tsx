export default async function userRegister(
  name: string,
  email: string,
  tel: string,
  password: string
): Promise<{ token: string; data: { name: string; email: string; role: string } }> {
  const response = await fetch(
    `https://be-coop.vercel.app/api/v1/auth/register`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, tel, password, role: 'user' }),
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.msg || 'Registration failed.');
  }
  return data;
}
