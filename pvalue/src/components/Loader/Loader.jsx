import React from "react";

const Loader = ({
  message = "Processing...",
  subMessage = "Please wait, this may take a moment",
}) => {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        color: "white",
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "12px",
          padding: "32px",
          maxWidth: "320px",
          margin: "16px",
          textAlign: "center",
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
          color: "#374151",
        }}
      >
        <div
          style={{
            position: "relative",
            marginBottom: "24px",
            width: "64px",
            height: "64px",
            margin: "0 auto",
          }}
        >
          {/* Rotating border */}
          <div
            style={{
              width: "100%",
              height: "100%",
              border: "4px solid #e5e7eb",
              borderTop: "4px solid #ef4444", // red-500
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }}
          ></div>

          {/* Static logo centered inside */}
          <img
            src="/images/logo.png"
            alt="Logo"
            style={{
              width: "30px",
              height: "30px",
              objectFit: "contain",
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
            }}
          />
        </div>

        {/* Text messages */}
        <h3
          style={{
            fontSize: "18px",
            fontWeight: 600,
            color: "#1f2937",
            marginBottom: "8px",
          }}
        >
          {message}
        </h3>

        <p
          style={{
            fontSize: "14px",
            color: "#6b7280",
            marginBottom: "16px",
          }}
        >
          {subMessage}
        </p>

        {/* Bouncing Dots */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "4px",
          }}
        >
          {[0, 150, 300].map((delay, index) => (
            <div
              key={index}
              style={{
                width: "8px",
                height: "8px",
                backgroundColor: "#ef4444",
                borderRadius: "50%",
                animation: "bounce 1.4s ease-in-out infinite both",
                animationDelay: `${delay}ms`,
              }}
            ></div>
          ))}
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes bounce {
          0%,
          80%,
          100% {
            transform: scale(0);
            opacity: 0.5;
          }
          40% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default Loader;
