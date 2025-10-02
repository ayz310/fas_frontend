export default function Loader() {
  return (
    <div className="flex flex-col justify-center items-center h-screen backdrop-blur-md">
      <div className="relative">
        <div className="w-[157px] p-3 h-[150px] rounded-full overflow-hidden border-8 border-gray-200">
          <img
            src="images/logo.png"
            alt="Loader Image"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Spinning border */}
        <div className="absolute inset-0 flex justify-center items-center">
          <div className="w-[157px] h-[150px] border-8 border-transparent border-t-red-500 rounded-full animate-custom-spin"></div>
        </div>
      </div>

      {/* P-Value text below loader */}
      <div className="mt-4 text-gray-800 text-xl font-semibold">P-Value</div>
    </div>
  );
}
