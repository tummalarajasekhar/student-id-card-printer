import React from "react";

export interface IdCardProps {
  student: {
    enrollmentNo: string;
    fullName: string;
    grade: string;
    contact: string;
    bloodGroup?: string | null;
    photoUrl?: string | null;
    fatherName?: string | null;
    fatherContact?: string | null;
    motherName?: string | null;
    motherContact?: string | null;
  };
}

export function StudentIdCard({ student }: IdCardProps) {
  return (
    <div className="flex gap-[5mm] mb-[5mm] shrink-0 print:gap-[0mm] print:mb-0">
      
      {/* ==========================================
          FRONT SIDE (BLEED: 55mm x 87mm)
      ========================================== */}
      <div 
        className="print-exact relative flex-shrink-0 bg-white overflow-hidden box-border outline outline-[0.5px] outline-dashed outline-slate-400 print:outline-none"
        style={{ width: "55mm", height: "87mm" }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#FFE0B2] to-[#FF8A65] z-0" />

        {/* SAFE AREA */}
        <div 
          className="absolute z-10 flex flex-col border border-white"
          style={{ width: "50mm", height: "81mm", top: "3mm", left: "2.5mm", padding: "2mm" }}
        >
          {/* Header */}
          <div className="flex flex-col items-center justify-start text-center mb-1">
            <h1 className="text-[14px] font-black uppercase leading-none text-[#1a237e]">
              Kairos
            </h1>
            <h2 className="text-[7.5px] font-bold tracking-widest uppercase text-slate-900 mt-[1px]">
              International School
            </h2>
          </div>

          {/* Photo */}
          <div className="flex justify-center my-1.5">
            <div className="h-[25mm] w-[20mm] bg-white rounded-md overflow-hidden border-[1.5px] border-white shadow-sm flex-shrink-0">
              {student.photoUrl ? (
                <img src={student.photoUrl} alt="Student" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full bg-slate-200" />
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col flex-1 w-full text-[7.5px] text-slate-900 font-medium leading-[1.3]">
            <p><span className="font-bold">Blood Group:</span> {student.bloodGroup || ""}</p>
            <p><span className="font-bold">Contact:</span> {student.contact || "6305336735"}</p>
            <p><span className="font-bold">Enrollment No.:</span> {student.enrollmentNo || "24KIS020284"}</p>
            <p><span className="font-bold">Grade:</span> {student.grade || "Grade X B"}</p>
            
            <h2 className="text-[10px] font-bold uppercase text-center mt-2 leading-tight text-[#1a237e]">
              {student.fullName || "Tammineni Madhu Lekha"}
            </h2>
          </div>

          {/* Footer / Signature */}
          <div className="flex flex-col items-center justify-end mt-auto text-center">
             <span className="text-[6.5px] font-bold uppercase text-slate-900">Principal</span>
             <span className="font-serif text-[10px] italic text-slate-800 leading-none mt-[2px]" style={{ fontFamily: "'Brush Script MT', cursive" }}>
               Murakshi
             </span>
          </div>
        </div>
      </div>

      {/* ==========================================
          BACK SIDE (BLEED: 55mm x 87mm)
      ========================================== */}
      <div 
        className="print-exact relative flex-shrink-0 bg-white overflow-hidden box-border outline outline-[0.5px] outline-dashed outline-slate-400 print:outline-none"
        style={{ width: "55mm", height: "87mm" }}
      >
        {/* SAFE AREA */}
        <div 
          className="absolute z-10 flex flex-col border border-slate-200" 
          style={{ width: "50mm", height: "81mm", top: "3mm", left: "2.5mm", padding: "2.5mm" }}
        >
          {/* Return Address Block */}
          <div className="flex flex-col items-center text-center space-y-1">
            <p className="text-[7px] font-bold text-red-600">If found, please return it to</p>
            <h3 className="text-[12px] font-black uppercase text-[#1a237e] leading-none mt-1">
              Kairos
            </h3>
            <h4 className="text-[7px] font-bold uppercase text-slate-800 tracking-widest mb-1">
              International School
            </h4>
            <div className="text-[7px] font-medium text-slate-800 leading-snug">
              <p>Wipro Junction, Gopanpally,</p>
              <p>NALLAGANDLA, Hyderabad,</p>
              <p>Telangana - 500032</p>
              <p className="font-bold mt-1 text-[8.5px] text-[#1a237e]">+91 96155 81558</p>
            </div>
          </div>

          <div className="w-full border-t border-slate-300 my-2.5" />

          {/* Parents Block */}
          <div className="flex flex-col text-[7.5px] text-slate-900 leading-[1.4]">
            <div className="mb-1.5">
              <p><span className="font-bold">Father:</span> {student.fatherName || "Tamminani Sriku"}</p>
              <p><span className="font-bold">Contact:</span> {student.fatherContact || "6305336735"}</p>
            </div>
            <div>
              <p><span className="font-bold">Mother:</span> {student.motherName || "Tamminani Jaya"}</p>
              <p><span className="font-bold">Contact:</span> {student.motherContact || "8978946354"}</p>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}