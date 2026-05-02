export interface View {
  id: string;
  nombre: string;
  url: string;
  orden: number;
  tiempo: number;
  estado: 'activo' | 'inactivo';
}

export interface CalendarEvent {
  id: string;
  titulo: string;
  descripcion: string;
  fecha_inicio: string; // formato "DD/MM/YYYY" o parseable
  hora_inicio: string;  // formato "HH:MM"
  estado: 'pendiente' | 'cumplido' | 'vencido';
  responsable: string;
}

export interface DashboardData {
  views: View[];
  events: CalendarEvent[];
}



export async function fetchDashboardData(): Promise<DashboardData> {
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz4sD-UhBLln2ZPfJqaHik7CMM2Yc72CAPFfT73m67vtukFsAMLX7Gs87IQpInQZahL/exec';
  
  try {
    const response = await fetch(SCRIPT_URL);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    
    // Filtrar activas y ordenar vistas
    if (data.views) {
      data.views = data.views
        .filter((v: View) => v.estado === 'activo')
        .sort((a: View, b: View) => a.orden - b.orden);
    }
    
    return data;
  } catch (error) {
    console.error('Error al obtener los datos de Apps Script:', error);
    // En caso de error, podríamos retornar los mocks o lanzar el error
    throw error;
  }
}
