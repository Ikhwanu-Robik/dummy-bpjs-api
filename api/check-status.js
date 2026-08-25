import { neon } from '@neondatabase/serverless';

export async function POST(request) {
  try {
    const data = await request.json();
    const authHeader = request.headers.get('authorization');
    if (authHeader !== process.env.CONS_ID) {
      return new Response(JSON.stringify({ message: "Your cons id is invalid" }), { status: 403, headers: { "Content-Type": "application/json" } });
    }
    const nik = data.NIK || data.nik;

    if (!nik) {
      return new Response(JSON.stringify({ error: "Missing NIK" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    const sql = neon(process.env.DATABASE_URL);
    
    const rows = await sql`SELECT * FROM members WHERE nik = ${nik}`;

    if (rows.length === 0) {
      return new Response(JSON.stringify({ NIK: nik, member: false }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const memberData = rows[0];
    
    // Check if active_until is in the future
    const activeUntilDate = new Date(memberData.active_until);
    const currentDate = new Date();
    // Reset time of currentDate to 00:00:00 for accurate date comparison
    currentDate.setHours(0, 0, 0, 0);
    const isMemberActive = activeUntilDate >= currentDate;

    // Format active_until as DD-MM-YYYY as shown in the example
    const day = String(activeUntilDate.getDate()).padStart(2, '0');
    const month = String(activeUntilDate.getMonth() + 1).padStart(2, '0');
    const year = activeUntilDate.getFullYear();
    const formattedDate = `${day}-${month}-${year}`;

    return new Response(JSON.stringify({
      NIK: memberData.nik,
      full_name: memberData.full_name,
      member: isMemberActive,
      active_until: formattedDate
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error(error);
    return new Response(
      JSON.stringify({
        error: "Invalid JSON body or Internal Server Error",
      }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
