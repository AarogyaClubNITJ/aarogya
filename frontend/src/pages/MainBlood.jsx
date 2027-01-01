import {useEffect,useState} from 'react'
import BloodForm from '../components/BloodForm'
import CheckBlood from '../components/CheckBlood'
import Eligibility from '../components/Eligibility'
import BloodAlly from '../components/BloodAlly'
import Donors from '../components/Donors'

const MainBlood = () => {
    const [visible, setVisible] = useState(false);

  useEffect(() => {
    
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    
    <div className={` sm:mx-6 lg:mx-0 transition-opacity duration-1000 ease-out transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      }`}>
        <div className=' rounded-xl'>

        <CheckBlood/>
      <div className=" sm:px-8 mt-8">
        <BloodForm />
      </div>

        <BloodAlly/>
        <Eligibility/>
        <Donors/>
        </div>
    </div>
  )
}

export default MainBlood
