export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            Termeni și Condiții
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              1. Acceptarea Termenilor
            </h2>
            <p className="text-gray-600 mb-6">
              Prin utilizarea acestui serviciu, acceptați termenii și condițiile prezentate mai jos.
            </p>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              2. Descrierea Serviciului
            </h2>
            <p className="text-gray-600 mb-6">
              Acest serviciu oferă instrumente pentru calcularea și raportarea emisiilor de carbon în sectorul agricol.
            </p>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              3. Responsabilitatea Utilizatorului
            </h2>
            <p className="text-gray-600 mb-6">
              Utilizatorul este responsabil pentru acuratețea datelor introduse și pentru utilizarea corectă a serviciului.
            </p>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              4. Confidențialitatea Datelor
            </h2>
            <p className="text-gray-600 mb-6">
              Datele utilizatorului sunt protejate conform politicii de confidențialitate.
            </p>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              5. Modificări
            </h2>
            <p className="text-gray-600 mb-6">
              Ne rezervăm dreptul de a modifica acești termeni în orice moment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
