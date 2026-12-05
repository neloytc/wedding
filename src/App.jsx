import Hero from './components/Hero'
import Gallery from './components/Gallery'
import { Rsvp, Wishes } from './components/Forms'
import { Blessing, Countdown, Invitation, Families, LoveStory, Events, Schedule, DressCode, Gift, Contact, Footer } from './components/Sections'
export default function App() {
  return (
    <>
      <Hero /><main>
        <Blessing /><Countdown /><Invitation /><Families /><LoveStory /><Gallery />
        <Events /><Schedule /><DressCode /><Gift /><Rsvp /><Wishes /><Contact />
      </main><Footer />
    </>
  )
}
