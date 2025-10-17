export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            Politica de Confidențialitate
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              1. Informații Colectate
            </h2>
            <p className="text-gray-600 mb-6">
              Colectăm informații personale necesare pentru furnizarea serviciului, inclusiv nume, email și date de raportare.
            </p>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              2. Utilizarea Informațiilor
            </h2>
            <p className="text-gray-600 mb-6">
              Informațiile sunt utilizate pentru a furniza serviciul, a îmbunătăți experiența utilizatorului și pentru comunicări legate de serviciu.
            </p>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              3. Securitatea Datelor
            </h2>
            <p className="text-gray-600 mb-6">
              Implementăm măsuri de securitate pentru a proteja datele personale ale utilizatorilor.
            </p>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              4. Partajarea Informațiilor
            </h2>
            <p className="text-gray-600 mb-6">
              Nu partajăm informațiile personale cu terțe părți fără consimțământul explicit al utilizatorului.
            </p>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              5. Drepturile Utilizatorului
            </h2>
            <p className="text-gray-600 mb-6">
              Utilizatorii au dreptul de a accesa, modifica sau șterge datele personale.
            </p>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              6. Contact
            </h2>
            <p className="text-gray-600 mb-6">
              Pentru întrebări legate de confidențialitate, vă rugăm să ne contactați.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
