import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { deletePhotoRecord, loadPhotoRecords, savePhotoRecord } from './photoStorage';
import { applyAlphaRegion, getCenteredSubjectPlacement, getGroundedSubjectPlacement, inspectAlphaPlane, parseImageCommand, reviewVehicleMask } from './vehicleImageEngine.mjs';
import { runVehicleBatch } from './vehicleBatchPipeline.mjs';
import StitchReferenceHub from './StitchReferenceHub';
import {
  ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpRight, Camera, CarFront, Check, ChevronDown,
  CircleHelp, Globe2, ImagePlus, Images, Menu, Play, RotateCcw, Share2,
  SlidersHorizontal, Sparkles, X
} from 'lucide-react';

type Locale = 'en' | 'ar';
type Screen = 'studio' | 'services' | 'assistant' | 'library' | 'tasks' | 'team' | 'profile' | 'settings';
type Photo = { id: string; file: File; url: string; processedBlob?: Blob; processedUrl?: string; processedBackground?: 'white' | 'transparent'; cutoutBlob?: Blob; processingState?: 'queued' | 'processing' | 'ready' | 'needs-review' | 'failed'; processingError?: string; approved?: boolean };

const messages = {
  en: {
    studio: 'Studio', services: 'Explore services', assistant: 'MSHKUR AI', library: 'My work', tasks: 'Tasks', profile: 'Profile', settings: 'Settings',
    title: 'Perfect Car Photos', subtitle: 'Clean, consistent vehicle images start here.',
    uploadTitle: 'Bring your car photo', uploadHint: 'Choose from your gallery or take a new photo.',
    gallery: 'Ch¶»§q«^