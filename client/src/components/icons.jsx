/* Interface icons: Iconly free set (react-iconly, MIT), Curved style, coloured by the surrounding text.
   Imported one file at a time: the package's main entry (and its IconlyProvider) pulls in all 104 icons in
   six styles, which doubled the bundle. Add an icon here before using it anywhere.
   Brand marks (WhatsApp, Instagram) are not in Iconly; those stay as Phosphor logos. */
import ArrowLeftIcon from 'react-iconly/dist/Icons/ArrowLeft.mjs'
import ArrowRightIcon from 'react-iconly/dist/Icons/ArrowRight.mjs'
import Bag2Icon from 'react-iconly/dist/Icons/Bag2.mjs'
import CallIcon from 'react-iconly/dist/Icons/Call.mjs'
import CategoryIcon from 'react-iconly/dist/Icons/Category.mjs'
import ChevronDownIcon from 'react-iconly/dist/Icons/ChevronDown.mjs'
import ChevronLeftIcon from 'react-iconly/dist/Icons/ChevronLeft.mjs'
import ChevronRightIcon from 'react-iconly/dist/Icons/ChevronRight.mjs'
import ChevronUpIcon from 'react-iconly/dist/Icons/ChevronUp.mjs'
import CloseSquareIcon from 'react-iconly/dist/Icons/CloseSquare.mjs'
import DeleteIcon from 'react-iconly/dist/Icons/Delete.mjs'
import FilterIcon from 'react-iconly/dist/Icons/Filter.mjs'
import LocationIcon from 'react-iconly/dist/Icons/Location.mjs'
import MessageIcon from 'react-iconly/dist/Icons/Message.mjs'
import PeopleIcon from 'react-iconly/dist/Icons/People.mjs'
import SearchIcon from 'react-iconly/dist/Icons/Search.mjs'
import ShieldDoneIcon from 'react-iconly/dist/Icons/ShieldDone.mjs'
import TickSquareIcon from 'react-iconly/dist/Icons/TickSquare.mjs'
import UserIcon from 'react-iconly/dist/Icons/User.mjs'

const curved = (Icon) => {
  const Curved = (props) => <Icon set="curved" stroke="regular" primaryColor="currentColor" {...props} />
  return Curved
}

export const ArrowLeft = curved(ArrowLeftIcon)
export const ArrowRight = curved(ArrowRightIcon)
export const Bag2 = curved(Bag2Icon)
export const Call = curved(CallIcon)
export const Category = curved(CategoryIcon)
export const ChevronDown = curved(ChevronDownIcon)
export const ChevronLeft = curved(ChevronLeftIcon)
export const ChevronRight = curved(ChevronRightIcon)
export const ChevronUp = curved(ChevronUpIcon)
export const CloseSquare = curved(CloseSquareIcon)
export const Delete = curved(DeleteIcon)
export const Filter = curved(FilterIcon)
export const Location = curved(LocationIcon)
export const Message = curved(MessageIcon)
export const People = curved(PeopleIcon)
export const Search = curved(SearchIcon)
export const ShieldDone = curved(ShieldDoneIcon)
export const TickSquare = curved(TickSquareIcon)
export const User = curved(UserIcon)
