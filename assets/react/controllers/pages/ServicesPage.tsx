import React, { useEffect, useRef, useState } from "react";
import "../../../styles/app.css";
const ServicesPage = () => {
  const categories = [
    {
      id: 1,
      title: "Haircut",
    },
    {
      id: 2,
      title: "Beard",
    },
    {
      id: 3,
      title: "Color",
    },
    {
      id: 4,
      title: "Kids",
    },
    {
      id: 5,
      title: "Styling",
    },
    {
      id: 6,
      title: "Treatment",
    },
  ];

  const sections = [
    {
      id: 1,
      category_id: 1,
      service_title: "Classic Men's Cut",
      service_desc:
        "A traditional men's haircut with clean lines and expert styling.",
      price: "30$",
      time: "30 min",
    },
    {
      id: 2,
      category_id: 1,
      service_title: "Fade Haircut",
      service_desc:
        "A modern fade style haircut that blends seamlessly from top to bottom.",
      price: "35$",
      time: "35 min",
    },
    {
      id: 3,
      category_id: 2,
      service_title: "Beard Trim",
      service_desc:
        "Expert trimming and shaping of your beard for a clean, polished look.",
      price: "15$",
      time: "15 min",
    },
    {
      id: 4,
      category_id: 2,
      service_title: "Beard Styling + Shave",
      service_desc:
        "Full beard care with oil, trimming, and straight razor shave for sharp definition.",
      price: "25$",
      time: "25 min",
    },
    {
      id: 5,
      category_id: 3,
      service_title: "Hair Coloring",
      service_desc:
        "Full hair coloring with professional-grade dyes and expert application.",
      price: "60$",
      time: "90 min",
    },
    {
      id: 6,
      category_id: 3,
      service_title: "Highlights",
      service_desc:
        "Add dimension and shine to your hair with carefully applied highlights.",
      price: "70$",
      time: "120 min",
    },
    {
      id: 7,
      category_id: 4,
      service_title: "Kids' Haircut",
      service_desc:
        "Fun and quick haircuts for children under 12 by experienced stylists.",
      price: "20$",
      time: "25 min",
    },
    {
      id: 8,
      category_id: 5,
      service_title: "Wash & Blow Dry",
      service_desc:
        "Hair wash followed by a professional blow-dry and basic styling.",
      price: "25$",
      time: "30 min",
    },
    {
      id: 9,
      category_id: 5,
      service_title: "Event Styling",
      service_desc:
        "Hair styled to perfection for weddings, parties, and special events.",
      price: "50$",
      time: "60 min",
    },
    {
      id: 10,
      category_id: 6,
      service_title: "Deep Conditioning Treatment",
      service_desc:
        "Revive dry and damaged hair with a rich, nourishing treatment.",
      price: "40$",
      time: "45 min",
    },
  ];
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [bookingFlowSession, setBookingFlowSession] = useState(() => {
    const saved = sessionStorage.getItem("choosenServiceCategoryId");
    return saved ? JSON.parse(saved) : [];
  });

  const scrollToSection = (index: number) => {
    sectionRefs.current[index]?.scrollIntoView({ behavior: "smooth" });
    setActiveIndex(index);
  };

  useEffect(() => {
    const jsonObject = JSON.stringify(bookingFlowSession);
    sessionStorage.setItem("choosenServiceCategoryId", jsonObject);
  }, [bookingFlowSession]);

  const setServiceToSession = (id) => {
    setBookingFlowSession((prev) => [...prev, { id }]);
  };

  return (
    <>
      <nav className="flex justify-between p-2 md:py-4 md:px-8">
        <img
          src="https://images-platform.99static.com//aDLAuTC-mZ5weOY0JuvY3VCXwiw=/322x317:1677x1672/fit-in/500x500/99designs-contests-attachments/115/115080/attachment_115080175"
          height={50}
          width={50}
          alt=""
        />
        <button className="cursor-pointer">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            fill="#000000"
            viewBox="0 0 256 256"
          >
            <path d="M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z"></path>
          </svg>
        </button>
      </nav>
      {/* ------ next part of the page ------*/}
      <div
        className={
          "grid grid-cols-12 justify-center flex-grow w-full md:max-w-4xl mx-auto"
        }
      >
        <section className="flex flex-col w-full col-span-12 md:col-span-7 px-2 md:px-4">
          <div role="tablist" className="tabs tabs-border mb-4">
            {categories.map((category, index) => (
              <a
                key={category.id}
                onClick={() => scrollToSection(index)}
                role="tab"
                className={`tab ${activeIndex === index ? "tab-active" : ""}`}
              >
                {category.title}
              </a>
            ))}
          </div>
          {categories.map((category, index) => (
            <section
              key={category.id}
              // ref={(el) => (sectionRefs.current[index] = el)}
              ref={(el) => {
                sectionRefs.current[index] = el;
              }}
            >
              <h2 className="text-lg font-bold mb-6 mt-4 px-2">
                {category.title}
              </h2>
              <section>
                {sections
                  .filter((section) => section.category_id === category.id)
                  .map((section, index) => (
                    <div
                      className={"relative group cursor-pointer mb-4 p-2"}
                      onClick={() => {
                        setServiceToSession(section.id);
                      }}
                    >
                      <div className="before:absolute before:-inset-1 before:block before:rounded-lg before:transition-colors before:duration-200 group-hover:before:bg-primary/10">
                        <p className={"font-medium mb-1 text-base"}>
                          {section.service_title}
                        </p>
                        <p className={"text-sm text-neutral/60"}>
                          {section.service_desc}
                        </p>
                        <span className={"text-sm font-light"}>
                          {section.price} ・ {section.time}
                        </span>
                      </div>
                    </div>
                  ))}
              </section>
            </section>
          ))}
        </section>
        <aside className="relative hidden md:block md:w-full md:px-10 rounded-3xl col-span-12 md:col-span-5 h-[30%] text-white pt-3 bg-gradient-to-t from-gray-900 to-blue-900">
          <span className="absolute left-0 top-[30%] h-[25px] w-[25px] bg-white rotate-90 rounded-tl-full rounded-tr-full"></span>
          <span className="absolute right-0 top-[30%] h-[25px] w-[25px] bg-white -rotate-90 rounded-tl-full rounded-tr-full"></span>
          <div className="flex flex-col justify-between h-full pb-14">
            <h3 className="mb-4">Appointment summary</h3>
            <div className="p-4">No services added yet</div>
            <button className={"btn btn-primary btn-block"}>Next</button>
          </div>
        </aside>
      </div>
    </>
  );
};

export default ServicesPage;
