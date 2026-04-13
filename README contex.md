

metrica-de-gastos


Introducción
Este proyecto tiene como fin solucionar un problema concreto, saber en dónde se va la plata de las personas, para así conocer cuáles son los tipos de gastos de cada usuario, implementando métricas y estadísticas de flujo de efectivo, con una identidad visual agradable. Y fácil de entender.

Objetivo 
Crear una aplicación que mida los gastos del usuario 


Idea detallada de la app 

Crear una aplicación para dispositivos móviles, la cual se encargue de registrar los tipos de gastos de las personas.

Sugerir datos (ingresos semanales y hacer el promedio de ingresos mensuales, medio de pago, categoría del gasto, hora del gasto, etc.) para detectar patrones.

Asegurar que sea escalable para recopilar información diaria/semanal/mensual (saber cuánto se gasta al día, a la semana y al mes, que cada contenedor tenga su gráfica [día, semana y mes]).

Análisis Automático:
Calcular sumatoria de gastos diarios, semanales y mensuales.
Identificar qué gastos se repiten más y bajo qué circunstancias (día, categoría, necesidad).
Proporcionar un ranking de los gastos más frecuentes y más costosos.
Que los datos ingresados se guarden en la base de datos y se muestren en pantalla 
Sugerir formas de visualización (gráficos dinámicos, dashboards)
Recomendar métodos para reducir gastos hormiga en función de los datos detectados.

el stack más optimizado para este caso específico es:

Frontend: React Native con TypeScript. Te da la flexibilidad de manejar estados complejos de gastos de forma ordenada.

Motor de Base de Datos: SQLite. Te permite escalar de "información diaria" a "históricos anuales" sin perder rendimiento.

Generación de .apk: Expo Application Services (EAS). Facilita la compilación del binario listo para instalar.


Estructura sugerida:

gastos: (id, monto, categoria_id, fecha, hora, nota).

categorias: (id, nombre, icono, es_recurrente).

ingresos: (id, monto, periodicidad).



Componente  Tecnología Recomendada  Función
Gráficos Dinámicos  Victory (RN) o FL Chart (Flutter)   Mostrar el "donde se va la plata" con anillos y barras.
Lógica de Análisis  Funciones de Agregación SQL Calcular promedios mensuales y detectar repeticiones.
Identidad Visual    Material Design 3   Sistema de diseño limpio, moderno y fácil de entender.






1. Configuración del Entorno (Setup)
# Crear el proyecto

npx create-expo-app metrica-de-gastos --template tabs



# Instalar dependencias críticas

npx expo install expo-sqlite expo-font lucide-react-native






2. Estructura de Carpetas Recomendada
Para mantener el código limpio mientras escalas a métricas complejas, utiliza esta organización:

/src/database: Configuración de SQLite y funciones de acceso a datos (Queries).

/src/context: Para manejar el estado global de los gastos y el presupuesto.

/src/components: Botones, inputs y las tarjetas de las gráficas.

/src/screens: Registro de gasto, Dashboard y Análisis de patrones.

/src/utils: Funciones para formatear moneda y calcular promedios.






Columna Tipo    Descripción
id  INTEGER (PK)    Identificador único.
monto   REAL    El valor del gasto.
categoria   TEXT    Ej: Alimentación, Transporte, Ocio.
fecha   TEXT    Formato ISO8601 (YYYY-MM-DD) para filtros fáciles.
hora    TEXT    Para detectar patrones horarios.
es_hormiga  INTEGER Booleano (0 o 1) para el análisis de reducción.
metodo_pago TEXT    Efectivo, tarjeta, etc.






3. Código Base: Inicialización de la DB
Crea un archivo en /src/database/db.js para asegurar que la tabla exista apenas abra la app:




import * as SQLite from 'expo-sqlite';



const db = SQLite.openDatabase('gastos.db');



export const setupDatabase = () => {

  db.transaction(tx => {

    tx.executeSql(

      `CREATE TABLE IF NOT EXISTS gastos (

        id INTEGER PRIMARY KEY AUTOINCREMENT, 

        monto REAL, 

        categoria TEXT, 

        fecha TEXT, 

        hora TEXT, 

        es_hormiga INTEGER

      );`

    );

  });

};








4. Lógica de Análisis de Patrones (Concepto)
Para identificar qué gastos se repiten, no necesitas una IA compleja inicialmente; basta con lógica SQL. Por ejemplo, para el Ranking de Gastos, tu código debería ejecutar una consulta similar a esta:




SELECT categoria, SUM(monto) as total 

FROM gastos 

GROUP BY categoria 

ORDER BY total DESC;



SELECT categoria, SUM(monto) as total 

FROM gastos 

GROUP BY categoria 

ORDER BY total DESC;





Esto te permitirá alimentar directamente tus gráficos dinámicos (como un gráfico de dona o de barras) para mostrarle al usuario visualmente hacia dónde se va su dinero.










5. Propuesta de Paleta de Colores (UI/UX)
He seleccionado una paleta basada en Material Design 3, buscando un equilibrio entre lo profesional y lo moderno.

Colores Principales
Elemento    Color Hex   Uso Sugerido
Ingresos    #2ECC71 Botones de suma, indicadores de saldo positivo.
Gastos  #FF6F61 Botones de resta, alertas de gasto elevado, "Gastos Hormiga".
Fondo (Light)   #F8F9FA Fondo principal de la aplicación.
Fondo (Dark)    #121212 Superficies en modo oscuro.
Texto Primario  #2C3E50 Títulos y montos principales.
Acento/Neutro   #3498DB Enlaces, selección de categorías y navegación.





6. Formulario de Ingreso de Datos (React Native)
Este es un ejemplo funcional utilizando componentes básicos y el estado de React. Está diseñado para ser limpio y fácil de entender.



import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Switch } from 'react-native';

const FormularioGasto = ({ onSave }) => {
  const [monto, setMonto] = useState('');
  const [categoria, setCategoria] = useState('');
  const [esHormiga, setEsHormiga] = useState(false);

  const handleGuardar = () => {
    const nuevoGasto = {
      monto: parseFloat(monto),
      categoria,
      esHormiga,
      fecha: new Date().toISOString(),
    };
    console.log('Gasto guardado:', nuevoGasto);
    // Aquí llamarías a la función de SQLite para insertar
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Monto del Gasto</Text>
      <TextInput
        style={styles.input}
        placeholder="$ 0.00"
        keyboardType="numeric"
        value={monto}
        onChangeText={setMonto}
      />

      <Text style={styles.label}>Categoría</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej. Comida, Transporte..."
        value={categoria}
        onChangeText={setCategoria}
      />

      <View style={styles.row}>
        <Text style={styles.label}>¿Es un gasto hormiga?</Text>
        <Switch
          value={esHormiga}
          onValueChange={setEsHormiga}
          trackColor={{ false: "#767577", true: "#FF6F61" }}
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleGuardar}>
        <Text style={styles.buttonText}>Registrar Gasto</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 15,
    margin: 10,
    elevation: 3, // Sombra en Android
  },
  label: {
    fontSize: 16,
    color: '#2C3E50',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D5DBDB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  button: {
    backgroundColor: '#FF6F61', // Color coral definido arriba
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default FormularioGasto;




7. Experiencia de Usuario (UX)
Para que la app no sea "tediosa" de usar diariamente:

Valores Predeterminados: Si el usuario abre la app a las 8:00 AM, podrías sugerir por defecto la categoría "Desayuno" o "Transporte".

Teclado Numérico Directo: Asegúrate de que al tocar el campo de monto, el teclado numérico se abra automáticamente (propiedad autoFocus).

Feedback Visual: Cuando se guarde el gasto, muestra una pequeña animación o un mensaje breve (Toast) que diga "¡Gasto registrado!" usando el color verde de ingresos para dar una sensación de control.






__________________________________________________





1. División de Roles (El Equipo)
Para un equipo pequeño, estas son las áreas de responsabilidad:

A. Arquitecto de Datos (Backend Local)
Responsabilidad: Todo lo que ocurre "bajo el capó".

Tareas: * Configurar SQLite y escribir las funciones CRUD (Crear, Leer, Actualizar, Borrar).

Escribir las consultas SQL complejas para los reportes (sumatorias por semana/mes).

Manejar el Context de React para que los datos estén disponibles en toda la app.

B. Desarrollador de Interfaz (Frontend/UI)
Responsabilidad: La identidad visual y la interacción del usuario.

Tareas:

Crear el sistema de diseño (botones, inputs, tipografía) basado en la paleta definida.

Implementar la navegación entre pantallas (Tabs).

Construir el formulario de ingreso y la lista de movimientos.

C. Especialista en Análisis y Gráficos (Logic/UX)
Responsabilidad: Transformar datos crudos en información útil.

Tareas:

Implementar la librería de gráficos (Victory o FL Chart).

Programar la lógica de detección de "Gastos Hormiga".

Asegurar que las métricas (diarias, semanales, mensuales) sean precisas y fáciles de entender.

2. Fases del Proyecto (El Roadmap)
Dividir el trabajo en fases permite tener un MVP (Producto Mínimo Viable) funcionando lo antes posible.

Fase 1: El "Esqueleto" (Semana 1)
Objetivo: Tener la app instalada con navegación básica y base de datos lista.

Tareas clave:

Setup del proyecto con Expo.

Creación de las tablas en SQLite.

Navegación por pestañas (Home, Estadísticas, Perfil).

Fase 2: Flujo de Caja (Semana 2)
Objetivo: Que el usuario pueda guardar y ver sus gastos e ingresos.

Tareas clave:

Formulario de registro (el que ya empezamos).

Pantalla de "Historial" que lea de la base de datos.

Lógica para distinguir entre Ingreso (+) y Gasto (-).

Fase 3: El Cerebro de Métricas (Semana 3)
Objetivo: Visualización de datos y análisis automático.

Tareas clave:

Integración de gráficos dinámicos.

Cálculo de sumatorias por periodos (Día/Semana/Mes).

Implementación del ranking de gastos más costosos.

Fase 4: Pulido y APK (Semana 4)
Objetivo: Experiencia de usuario "premium" y distribución.

Tareas clave:

Implementar el "Auto-complete" de categorías por hora.

Añadir Toasts y animaciones de feedback.

Generar el .apk mediante EAS Build.

3. Coordinación Técnica (Tips para el equipo)
Para que el equipo de metrica-de-gastos trabaje en sincronía:

Git Flow: Usen ramas independientes. El de UI trabaja en feature/ui-design, el de datos en feature/sqlite-logic. Unan todo en main solo cuando funcione.

Mock Data: Mientras el de datos termina la DB, el de UI puede usar "datos falsos" (un simple objeto JSON) para no detenerse.

Clean Code: Como usan TypeScript, definan una interface global para el objeto Gasto. Así todos saben exactamente qué datos tiene un gasto (monto, fecha, id, etc.).



