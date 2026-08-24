import { neon } from '@neondatabase/serverless';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const nik = formData.get('nik');
    const full_name = formData.get('full_name');
    const active_until = formData.get('active_until');

    if (!nik || !full_name || !active_until) {
      return new Response("Missing required fields", { status: 400 });
    }

    const sql = neon(process.env.DATABASE_URL);
    
    await sql`
      INSERT INTO members (nik, full_name, active_until)
      VALUES (${nik}, ${full_name}, ${active_until})
      ON CONFLICT (nik) DO UPDATE 
      SET full_name = EXCLUDED.full_name, active_until = EXCLUDED.active_until
    `;

    // Redirect back to home
    return new Response(null, {
      status: 302,
      headers: {
        'Location': '/'
      }
    });

  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error: " + error.message, { status: 500 });
  }
}