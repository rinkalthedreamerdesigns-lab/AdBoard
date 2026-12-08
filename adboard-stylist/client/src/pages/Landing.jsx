import { useState } from 'react'
import useSmoothScroll from '../hooks/useSmoothScroll'
import Marquee from '../components/ui/Marquee'
import Header from '../components/sections/Header'
import Hero from '../components/sections/Hero'
import HowItWorks from '../components/sections/HowItWorks'
import UploadPhoto from '../components/sections/UploadPhoto'
import Recommendations from '../components/sections/Recommendations'
import TryOnDemo from '../components/sections/TryOnDemo'
import BeforeAfter from '../components/sections/BeforeAfter'
import Styles from '../components/sections/Styles'
import Trending from '../components/sections/Trending'
import WhyAdBoard from '../components/sections/WhyAdBoard'
import Testimonials from '../components/sections/Testimonials'
import FinalCTA from '../components/sections/FinalCTA'
import Footer from '../components/sections/Footer'

export default function Landing() {
  useSmoothScroll()
  // Shared so a tile in "Explore by mood" can filter the trending rail.
  const [category, setCategory] = useState('All')

  return (
    <>
      <div className="overflow-x-clip">
        <Header />
        <main>
          <Hero />
          <Marquee />
          <HowItWorks />
          <UploadPhoto />
          <Recommendations />
          <TryOnDemo />
          <BeforeAfter />
          <Styles onPick={setCategory} />
          <Trending category={category} onCategory={setCategory} />
          <WhyAdBoard />
          <Testimonials />
          <FinalCTA />
        </main>
        <Footer />
      </div>
    </>
  )
}
