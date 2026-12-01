import { useState } from 'react';
import { ArrowLeft, ExternalLink, Images, LayoutGrid, X } from 'lucide-react';
type Design = { id: string; folder: string; title: string; group: string };
const designs: Design[] = [
  {id:'mshkur_3',folder:'mshkur_3',title:'الرئيسية — الجوال',group:'الجوال أولاً'},
  {id:'mshkur_5',folder:'mshkur_5',title:'النتيجة والتعديل السريع',group:'الجوال أولاً'},
  {id:'mshkur_6',folder:'mshkur_6',title:'استديو الإعلان — الجوال',group:'الجوال أولاً'},
  {id:'mshkur_1',folder:'mshkur_1',title:'تفاصيل السيارة',group:'المعرض والسيارات'},
  {id:'mshkur_2',folder:'mshkur_2',title:'مكتب المالك والمراجعة',group:'المعرض والسيارات'},
  {id:'_1',folder:'_1',title:'المشاريع والاستديو',group:'المعرض والسيارات'},
  {id:'_2',folder:'_2',title:'سجل الإعلانات',group:'المعرض والسيارات'},
  {id:'mshkur_7',folder:'mshkur_7',title:'استكشاف السيارات',group:'المعرض والسيارات'},
  {id:'mshkur_8',folder:'mshkur_8',title:'مساحة عمل المعرض',group:'المعرض والسيارات'},
  {id:'_3',folder:'_3',title:'العملاء والمحادثات',group:'المعرض والسيارات'},
  {id:'_8',folder:'_8',title:'فريق المعرض والصلاحيات',group:'المعرض والسيارات'},
  {id:'_6',folder:'_6',���q�^