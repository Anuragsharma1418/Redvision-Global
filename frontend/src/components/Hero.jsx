import React from "react";

const Hero = () => {
  return (
    <section className="relative h-[70vh] w-full">
      <img
        src="../../public/banner.jpg"
        alt="Banner"
        className="w-full h-full object-cover"
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-4">
        <h1
          className="text-4xl md:text-6xl font-bold mb-4 italic"
          style={{ fontFamily: "cursive" }} 
        >
          Welcome to Our Website
        </h1>
        <p
          className="text-lg md:text-2xl max-w-2xl italic"
          style={{ fontFamily: "cursive" }} 
        >
          Perform any operations with us.
        </p>
      </div>
    </section>
  );
};

export default Hero;