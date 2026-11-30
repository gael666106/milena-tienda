// ============================================
// MILENA - Conexión con Supabase
// ============================================

const SUPABASE_URL = 'https://mkvsaoivonijckreitgs.supabase.co';
const SUPABASE_KEY = 'sb_publishable_P_-iEdjImFKiVjX4T990jQ_4agZ1Thz';

// La clave publishable está diseñada para usarse en el navegador.
// Nunca coloques aquí una clave secret o service_role.
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

window.supabaseClient = supabaseClient;

console.log('Conexión con Supabase preparada');
